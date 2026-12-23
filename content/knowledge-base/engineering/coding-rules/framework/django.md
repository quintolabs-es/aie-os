Applies to Django services exposing a REST API through Django REST Framework (DRF). Every section applies to any Django service, except "Vertical slices", which applies when the service is organised in vertical slices (architecture design, "Vertical Slice Architecture").

### Project layout

- A package holds as many modules as it needs, one class per module, named as the `snake_case` of the class (`serializers/get_subscription_response.py` holds `GetSubscriptionResponse`).
- Never a module with several classes (`views.py`, `serializers.py`, `filters.py`, `controllers.py`, `domain.py`). A package's `__init__.py` may re-export the classes of its modules, but defines none.
- `common/` at the root of the service is a plain package, not an app, with technical code only, and abstract base models (see Models), never a concrete model. It never imports an app.
- Every value that changes between environments comes from an environment variable.
- Settings are a package, one module per environment next to a `common` module. An environment module imports from `common` and only overrides it.
- Prefer an explicit call from the service to a Django signal. A signal is for reacting to code you do not own (Django, third-party apps) or for technical cross-cutting effects; it never carries business logic, and code that relies on one never uses `update()`, `delete()` or `bulk_*()` on that model. What must happen after the commit uses `transaction.on_commit()`.

### Models

- `models/` holds one module per class, named as the class (`subscription.py` holds `Subscription`), and `models/__init__.py` exports every model.
- No business logic in models: it lives in the services. `__str__`, custom managers and querysets are allowed; a `save()` override never holds business rules.
- The choices of a field are a `TextChoices` nested in its model (`Subscription.Status`).
- Another service's data is referenced by its public id. When the service keeps a local copy of it (a synced model), that copy is a model of the service and the models reference it with a foreign key (`on_delete=models.PROTECT`).
- The indexes of a tenant-owned model start with the tenant id (`models.Index(fields=['tenant_id', 'status'])`).
- Uniqueness is a database constraint (`UniqueConstraint`), not a check in Python before the write.
- Fields shared by several models are defined once, in an abstract base model (`class Meta: abstract = True`, no table), and the models inherit from it instead of repeating them (for example a `TenantBaseModel` with `tenant_id`, a `TimestampedBaseModel` with the creation and update times). An abstract base model is named `<What>BaseModel`.
- An abstract base model follows the rules of the models, one per module. It lives in the app's `models/`, or in `common/` when several apps of the service share it.

### Services

- The business logic is in the services: the queries, the transaction, the rules and the writes. None in views, serializers or models.
- A service receives plain values (`tenant_id`, `subscription_id`, the validated data), never a request, so a view, a message consumer and a test call it the same way.

### ORM

#### Tenancy

- Every queryset is filtered by the tenant of the token (`tenant_id`) in the service, including the querysets inside a `Subquery`, an `Exists` or a `Prefetch`, as the "Multi-tenancy" section of the build conventions requires.

#### N+1 queries

- The service loads every relation the serializer reads: `select_related()` for a foreign key or one-to-one, `prefetch_related()` for a reverse foreign key or many-to-many.
- A filtered or ordered subset of a relation is prefetched with `Prefetch(lookup, queryset=..., to_attr=...)`. `.filter()`, `.exclude()` or `.order_by()` on a prefetched relation ignores the prefetch and queries once per object.
- No queries in a `SerializerMethodField` or in a loop: per-row counts and flags are `annotate()` in the service, and changes to a set are one statement (`update()`, `bulk_create()`, `bulk_update()`).
- Read the foreign key column already loaded (`subscription.product_id`), not the related object (`subscription.product.id`).

#### Annotations and aggregations

- Two aggregations over different multi-valued relations in one `annotate()` are wrong: the joins multiply the rows. Use `Count(..., distinct=True)`, or a `Subquery` per aggregation for other aggregates.

```python
# Wrong: both counts are multiplied by the join of the other relation.
Order.objects.annotate(item_count=Count('items'), note_count=Count('notes'))
# Right:
Order.objects.annotate(
    item_count=Count('items', distinct=True), note_count=Count('notes', distinct=True)
)
```

- `filter()` and `annotate()` do not commute: a `filter()` on a relation before the `annotate()` restricts the rows aggregated; after it, it filters on the result.
- A grouped query (`values(...).annotate(...)`) is ordered only by its grouped fields or its annotations: any other ordering field joins the grouping and splits the groups.

#### Reading and writing in bulk

- `only()` and `defer()` only after profiling: each deferred field read later is one more query per object.
- `iterator(chunk_size=...)` for large result sets read once; without `chunk_size` it ignores `prefetch_related()`.
- `update()`, `delete()` and `bulk_*()` skip `save()` and signals: never use them on a model whose `save()` override or signal receivers must run.
- No `len()` on a queryset where `.count()` is meant: `len()` loads every row.

### Transactions and concurrency

- A service that writes more than one row, or reads and then writes, runs in `transaction.atomic()`.
- Rows read and then changed by a use case that may run twice at the same time are locked with `select_for_update()` inside the transaction.
- A change computed from the current value uses `F()` (`update(quantity=F('quantity') + 1)`), not a read, a change in Python and a `save()`.
- `get_or_create()` and `update_or_create()` are safe under concurrency only with a unique constraint on their lookup fields.
- A create that may collide on a natural key runs in its own `transaction.atomic()` block (a savepoint under a caller's), and the `IntegrityError` is caught outside that block, never inside it: the service then answers it (a conflict for an API request, the existing row for a command).
- What must happen only after the commit (publishing a message, calling another service) is registered with `transaction.on_commit()`.

### Dates and time

- `USE_TZ = True` and `TIME_ZONE = 'UTC'` in the common settings. Every `datetime` is aware, never naive.
- The current instant comes from the service's clock, which returns `timezone.now()`. Nothing else calls `timezone.now()`. A service takes the clock as a parameter; views, consumers and tests pass it in.
- An instant is a `DateTimeField` (on PostgreSQL, `timestamp with time zone`): it keeps no zone and stores the instant normalized to UTC. Never a column without a time zone (`timestamp without time zone`), which relies on an unenforced "everything is UTC". A calendar date is a `DateField` (`date`), never a `DateTimeField` at midnight. A time zone is a `CharField` holding the IANA name, validated by constructing `ZoneInfo(name)`. A future local time is a `DateField`, a `TimeField` and the zone; the service computes its instant when it is due.
- A business date never comes from `date.today()`, `timezone.localdate()` or `now().date()`, which read the server's zone silently, but from `instant.astimezone(ZoneInfo(zone)).date()` with the zone of the derivation rule.
- No `__date`, `__year`, `__month`, `__day` or any other calendar lookup on an instant field: they read the instant in the current time zone, UTC unless a zone was activated, a day nobody chose. A filter by day is `__gte` and `__lt` with the instant bounds the caller sent.
- When the service bounds a day in a zone itself (a job over "yesterday" in the zone of a rule), the first instant of the day is `datetime.combine(day, time.min, tzinfo=ZoneInfo(zone))`, which `zoneinfo` resolves when midnight does not exist, and the end of the day is the first instant of the next day computed the same way: never a midnight written by hand with an offset, never `+ timedelta(hours=24)`.

### Decimal numbers

How a Django service keeps money and every other decimal number exact (build conventions, "Decimal Numbers").

- A decimal number is a `DecimalField` in a model, with the `max_digits` and `decimal_places` of its contract, and a `Decimal` in Python: never a `FloatField`, a `float` or a `float()` on the way.
- Django REST framework reads a JSON number with a fraction as a `float` (`JSONParser`) and writes a `Decimal` as one (`JSONRenderer`). The service replaces both in `DEFAULT_PARSER_CLASSES` and `DEFAULT_RENDERER_CLASSES`, with classes of `common/`: a parser that reads with `parse_float=Decimal`, and a renderer whose encoder writes the digits of each `Decimal` (the standard library cannot write an exact number; `simplejson` writes one, with `use_decimal` or `RawJSON`).
- A decimal field of a serializer is a `DecimalField` with `max_digits`, `decimal_places` and `coerce_to_string=False`, so the contract documents a number with its range.
- A `JSONField` that holds a decimal number has an `encoder` and a `decoder` that keep it exact: Django writes it with the standard library, which cannot write a `Decimal` as a number (`DjangoJSONEncoder` writes a string), and reads every fraction back as a `float`.
- A body read from another service is parsed with `json.loads(response.content, parse_float=Decimal)`, never `response.json()`, and a message payload the same way.
- An endpoint that takes or answers a decimal is tested with a raw body at the top of its range with all its decimals, and the bytes of the response are read back with `parse_float=Decimal`: the test client's `format='json'` and `response.json()` go through a float and hide the loss.

### Migrations

- Generate migrations with `python manage.py makemigrations <app>`, never by hand, read what it detected (a rename may come out as a removal and an addition), and commit them with the model change.
- `python manage.py makemigrations --check --dry-run` runs with the tests.
- Review the SQL with `python manage.py sqlmigrate <app> <migration>` before merging a migration that changes an existing table.
- Never edit or delete a migration applied in a shared environment: add a new one.
- A data migration is its own migration with `RunPython(forward, backward)`, and reads models with `apps.get_model('<app>', '<Model>')`, never by importing them.
- Backward-compatible schema changes, in Django: a new column is nullable or has a `db_default`; a column or table is removed in a later release, once no code reads it; on PostgreSQL, an index on a large table uses `AddIndexConcurrently` / `RemoveIndexConcurrently`, in a migration with `atomic = False`.

### Django REST Framework

- A view validates the input with its request serializer, calls its service with plain values (`tenant_id=request.auth.tenant_id`) and returns the response. Business rules and transactions are in the service, never in the view; a view may declare its base queryset (`queryset`, `get_queryset()`) and its filter class.
- The service's `urls.py` mounts the app under the API prefix and version.
- Each shape an endpoint exchanges (its request, its response, each nested serializer) is a class of its own, with a name unique in the service: the OpenAPI document needs unique names.
- Responses omit a value that is not set, never send it as `null` (build conventions, "API Conventions", "Fields").
- Serializers validate fields only and never query: everything they read is loaded by the service. Every field has a `help_text`.
- Every endpoint appears in the generated OpenAPI document with its request, its responses and its errors.
- Authentication, permissions, error rendering, filtering and pagination are the `REST_FRAMEWORK` defaults of the service. A view that overrides one says why.

### Tests

- An endpoint's integration tests run through the API with a client of a tenant. Its `404` cases include a request for another tenant's object; a list's tests include another tenant's rows, which the list never returns.
- A list whose serializer reads relations is tested with several rows and an assertion on the number of queries: it does not grow with the rows.
- Model factories are in `tests/<app>/factories.py`.
- Tests run against the database engine of production, never a substitute such as SQLite.
- A consumer is tested by calling `consume()` with a payload: what it writes, what it refuses, a redelivery. A publication is tested from the entry point of its slice, with the publisher patched in the service module and the on-commit callbacks executed.

### Vertical slices

How a Django service organised in vertical slices lays out its code. The rules of the sections above apply inside every slice.

- An app is split into features, one per business entity, named in plural (`subscriptions`), and each feature into slices, one per use case, named `<verb>_<object>` (`create_subscription`): `<app>/features/<feature>/<slice>/`.
- A slice groups its code in one package per kind of piece, only those it uses: `views/`, `services/`, `serializers/`, `filters/`, `consumers/`. A small slice may keep its modules at its root instead, named the same way; the same rules apply wherever a module is. The internal shape of its services is the slice's choice.
- Modules are named by their kind: `services/<endpoint>_service.py`, named after the entry point it serves; `views/<endpoint>_view.py`; `consumers/<entity>_<fact>_consumer.py` or `consumers/<entity>_<verb>_consumer.py`; `filters/<entity>_filters.py`; `serializers/<endpoint>_request.py`, `serializers/<endpoint>_response.py` and one module per nested serializer, named by its slice. Classes end in `Request`, `Response` (HTTP) and `Filters`.
- A slice never imports another slice, and a feature never imports another feature. Data of another entity is read through the models.
- Inside a slice, its modules import each other relatively; everything else (the models, `common`, other packages) is imported absolutely.
- A service never imports the entry points (views, consumers), the serializers or the filters of its slice; a consumer never imports its serializers or filters.
- Models never import features. A model with no use case of its own (a child model) needs no feature: the slices of its parent's feature write it.
- Shared code goes to the lowest level that covers every user: `features/<feature>/common/`, then `features/common/`. Only what two slices already use.
- These rules are enforced by architecture tests that check the imports. A new slice or feature is added to them.
