# Web UI

The screens of the product in the browser: how a screen is composed, what goes where, and what each state shows. A mockup follows these rules, and so does the screen that implements it. They say what the user sees; the design system of the product says which component draws it.

## General

- Every screen MUST be built from the design system of the product: its tokens and its components, with their stock variants only. A new color, size or variant is a design decision of the design system, not of a feature.
- **Only what is asked for.** A screen MUST show only what a feature pack asks for: no tab, action, column, filter, field, card or text for later or "to be complete". This file says where each kind of element stands; it does not make an element appear. When a pack asks for an element, it goes to the place this file gives it.
    - Every screen has, with no pack asking: the shell of the product (navigation and breadcrumbs), and the states that apply to it (see "States").
- A screen MUST NOT show a text that the feature pack does not give: no description under a page title, a form, a section, a field, an option or a dialog title, and no example in a placeholder. Without such a text, the labels carry the screen.
    - These texts are not descriptions and stay: error messages; messages that a requirement asks for; the reason a control is disabled ("Select the country first."); the empty value of a select ("Select a country"); the placeholder of a search, which names what it searches; the text of a confirmation.
- The names of cards, tabs and columns come from the feature pack, and the frontend does not change them. The exceptions are the names that this file sets: "General", the title of the main card, the names of the actions. When another name is better, the feature pack changes first.
- A detail shows values, not controls. A change is an action (a button), never a switch or an input in a row of values.
- Besides the neutral colors, the design system has three tones, each for one meaning: destructive for what destroys or failed, warning for what needs attention (an impersonation, a value near its limit), success for a result that is confirmed. Information uses the neutral colors. A status badge stays neutral unless the feature pack gives its status one of these meanings.
- Every count comes from the data, never from a fixed number: the count of each filter option, of each group, the total of a list and the selection.
- The content that the user reads or fills in MUST be at most 800 px wide, aligned to the left: a create form, a step of a wizard, and on an object page the alert, the pinned cards and a tab of cards. The page title, the object actions and the tabs keep the full width.
- A table or a list of items takes the full width, also in a tab of an object page.
- An edit dialog is at most 560 px wide. A confirmation is narrower.
- Dates, times, numbers and amounts follow the locale of the user. The default locale is English (United States): "Nov 5, 2026", "Nov 5, 2026, 10:42 AM".
    - An amount shows the currency code before the value, not a symbol: "EUR 120.00".
    - Dates and times are in the time zone of the user, unless the feature pack gives another one (the time zone of a subscription for its billing dates).
- An action is named by what the user does to the object ("Change subscription"), not by the record that the product makes to carry it out (an order).

## Navigation

- All navigation goes through the menu. An area with several object types is a menu item with a child item per type; while only one of its types is built, it is a parent with one child. A list page holds no way to another object type: no tabs, no switch between types.
- A parent item does not take the name of one of its children: it gets a name of its own.
- An object that belongs to another object (the order, the bill or the payment of a subscription) has no menu item and no list of its own, unless the feature pack asks for one. The user reaches it from the page of its owner. Opened directly, its path is the menu item of the owner, the owner, then the object.
- The settings of an object type, which apply to every object of the type, open from a Settings icon button in the header of its list, left of the primary action, on the page "<Objects> settings". Its tooltip and accessible name are "<Objects> settings". The breadcrumbs of that page are the list, "Settings", then the open setting. That page follows "Settings". The settings of the account, which belong to no list, open from the profile menu.
- A menu item of a list shows "⋯" on hover (always on a phone). It opens every action of the list page, with the same names: the primary action ("Create customer"), the list actions of the toolbar ("Import customers", "Export"), then Settings when the type has them.
- The foot of the menu is the profile of the signed-in user: the avatar, the name and a chevron. It opens a menu: the name and the email, "Profile", "Settings" (of the account), "Log out". There is no Settings item in the menu itself.
- The breadcrumbs show the path that the user took to the page, every page passed on the way, also when the path comes back to an object type it passed. The browser's Back returns to the previous step.
    - A page opened directly (a link, a reload, a new tab) shows the path of the menu: the menu items, then the page.
    - A choice in the menu starts a new path.
    - A long path collapses its middle into "…", which opens the hidden steps.
- The actions of a list and of an object page act on the object type of that list or page. An object that is only the result of an action on another object (an order) has no create action in its own list: not in the header, not in the empty state, not in "⋯".
- An object is created from its own area. A page of a related object offers the same create when the feature pack asks for it and the user has the right to create: the create page opens with the relation filled in, and the path goes back to that page.

## List

Use for: a list of one object type.

From the top: the page title with the primary action ("Create customer"), and left of it the Settings icon button when the object type has settings ("Navigation") → at most one item that asks for attention → the table.

The table:

1. The toolbar, in this order: search → one filter per filtered field → Reset → the list actions (Export), at the right end. Every control of the toolbar has the same height.
2. The action bar, only while rows are selected: "N selected", the bulk actions, the destructive action apart, clear.
3. The rows: selection, the ID in a monospaced font, the name as a link to the object's page, the attributes, the status, the row menu (⋯).
4. The pagination: the rows per page, the page, and the total of the rows after the search and the filters.

- A filter by the value of a field is a filter button with the name of the field. Each option shows its count. The chosen values show on the button. When every value is chosen, the button shows only the name of the field, with no count: the list is the same as with no filter. It is never a dropdown select.
- The status of the objects is a filter like any other field, not tabs, also when the feature pack asks for tabs. When the feature pack gives a default view (Active only), that value is selected when the list opens.
- Tabs above the table show the same objects in another way (a table, a board), when the feature pack asks for it. They never group the objects by a field, and never hold another object type ("Navigation").
- Reset shows only while the search or the filters differ from their defaults, and returns all of them to the defaults.
- A list MUST keep its view when the user comes back to it, by Back or by a breadcrumb: the search, the filters, the sort, the columns, the rows per page and the page. The view is part of the address of the page, so a reload and a shared link open the same view. A choice in the menu opens the list with its defaults.
- The search names what it searches, and the browser offers no saved values for it.
- A list is selectable when it has a bulk action, and only then. A selectable list has a selection column with a header that selects the rows of the page, the action bar, and "N of M row(s) selected." in the pagination. A list that is not selectable has none of them and shows "M row(s)".
- The Columns menu, when the feature pack asks for it, shows and hides every column of the list, the custom attributes included. Only the main column, which opens the object, is always shown.
- Every column head has the same text size. A sortable column shows its sort direction in the head.
- The row menu and the actions of the object's page are the same set of actions.
- Import and Export are text buttons, with no icon: an arrow next to them reads both ways.
- Where an action stands when a pack asks for it ("Only what is asked for"): a list action (Export, Import) at the right end of the toolbar, a bulk action in the action bar, the destructive one apart, an action on one object in the row menu.

### Row menu

- The row menu (⋯) holds the actions on one object, in groups with a separator between them: Open; the changes (Edit, Change status, Duplicate); Copy ID and Export; the destructive action last, alone, in the destructive style.
- A group that has no action for the object is left out.

### Bulk operation in progress

- While a bulk action runs, a progress card stands above the toolbar: a spinner, "<Action> · N of M objects done", "You can leave this page — the operation keeps running.", the count of the failures so far, a progress bar, and the actions "Show failed (K)", "Ask agent" and "Cancel".
- The list stays usable while the operation runs.

## Items

Use for: a list of objects that the user tells apart by their name and one fact. Each object shows at most: an image, the name, a description, one value and one status.

- Such a list MUST be items, not a table. One item per object, in a column: the image at the left, the name with the description under it, the value and then the status at the right end.
- It becomes a table, as "List" says, as soon as one of these is true:
    - an object shows more than one value besides its status;
    - the user sorts the list by a value;
    - the list has a bulk action, so its rows are selectable.
- The value is right-aligned; an amount shows its currency. The status is a badge. An object with no value shows "—".
- The whole item opens the object's page.
- The page title, the primary action, the toolbar (search, filters) and the pagination follow "List" when the feature pack asks for them.
- A list of related objects on an object page follows the same rule: items while it meets it, a table after.

## Object page

Use for: one object. The blocks come in this order, and a feature does not move them:

1. The header: the name, the status when the object has one, and "ID <id>" in a monospaced font. " · <description>" only when the object has a description field.
2. At most one alert, with at most one action: what the user must know about the object now (a step that failed, a change planned for a date). Information about the state of the object goes here, not into a card of its own.
3. The object actions: operations on the whole object (Archive, Suspend, Log in as). Never Edit. The destructive and irreversible actions are the danger zone of the actions: a group apart, last, in the destructive style. An object page has no "Danger zone" card; that card is for "Settings".
4. The pinned cards: the cards that stay on screen on every tab, above the tabs. A card goes here when the feature pack says it must be on the first screen; without that statement, it goes into a tab. One card takes the full width; two or more stand side by side on a wide screen.
5. The tabs. An object page with more than one card MUST show them as tabs, one card per tab, also when the object runs a process (an order). Cards are never stacked; only the pinned cards stand outside the tabs. The tab with the main card is the first tab and is named "General" on every object page, never "Overview" or "Summary", also when a feature pack or a mockup names it so. Only on a phone the AI summary stands before it ("Phone"). A tab comes with the content a pack gives it ("Only what is asked for"). With General alone, the page shows no tab row, only its content.

After General, the order of the tabs and a count in a tab name ("Billing · 4") are as the feature pack gives them. A mockup does not invent them: without an order or a count in the pack, the open point goes to the pack. The tab that holds each content is set by "Tabs" below, not by the feature pack.

An object that runs a process (an order) updates in place while it is open, with no toast. When a step fails, the alert holds the action that retries it; the other actions (Cancel) stay in the object actions.

An object with versions or drafts has the tab "Versions", unless the feature pack gives another place: its drafts and versions as a timeline ("Timeline"), newest first, each with its status, the exact date and time, and its author. Import into one object (its lines, its usage) is an object action.

### Tabs

- A tab holds one card. The card grows down with its groups ("Cards"), as the feature pack gives them; it does not become more cards.
- The General tab holds the main card.
- Each other card with a title, other than the pinned cards, is a tab of its own, named as the card ("Custom attributes"). When the feature pack puts fields into a card that exists (the main card), they are a group of that card.
- Each type of related objects that has its own page is a tab of its own, named after the type ("Subscriptions", "Orders"). One tab never holds two types.

### The main card

- The first card of the General tab is the main card of the object. The header only repeats its values.
- Its title is the object type ("Customer", "Plan"): not the object's name, and not "Summary".
- Its rows: the ID first, then the name (or the number, when the object has a number in place of a name), then the status, then the other fields. Groups (Address, Billing, the contacts) follow inside the same card.
- A part of the object that the object has exactly one of, and that does not exist without it, stays in the main card: its fields as rows, its own groups as groups. It moves to a tab of its own only when the feature pack says so.
- A part that the object has many of, with no page of its own (the items of a subscription, its plan of charges), gets a tab of its own, named after the part, with a table.
- The header is not edited in place. The name, the status and the ID change only through the main card's Edit or an object action.

### Cards

- Edit belongs to the card whose fields it changes, at the top right of that card. A card with editable fields has its own Edit, and the main card's Edit changes all the fields of the main card, the name included.
- A card action is a text button (Edit, Manage), with no icon.
- A value that only the API sets has no Edit of its own in the panel: its card shows Edit disabled, with a lock icon and the reason "Set through the API.".
- The status of the object drives the page: the status shown, the actions and the cards come from the state of the object. An archived object shows Restore (or Reactivate) in place of Archive, and its Edit disabled.
- An action that the object does not allow now stays in its place, disabled, with the reason: in a tooltip on a button, under the label in a menu ("This customer is archived.", "2 offers use this product."). An action that replaces another in a state (Reactivate for Archive) is not disabled: it takes the place of the other.
- Values, not controls: a status as a badge, IDs and URLs with a copy button, references as links. The object's own ID is the first row.
- A secondary group is a collapsible group inside the same card. More areas give more cards, each in a tab of its own ("Tabs"), not a new layout.

### Related objects

- A reference to another object that has its own page (the Customer of a Subscription) is a related object: it gets its own tab and is not edited from this page.
- A part of this object is not a related object, even with its own ID: it stands in the main card, or in a tab of its own when the object has many of it ("The main card").
- A list of related objects is a card with a title, one action and a table, or items as "Items" says, in the tab of its type ("Tabs"). The rules of a list apply. A row opens the related object's own page.
- It shows all the related objects, with the pagination of a list, 10 rows per page. A preview (the newest few and "View all") or another page size only when the feature pack gives it.

## Settings

- The settings of an object type ("Navigation") are one screen, with no tabs and no action in its header. The settings of the account are a screen of the same kind. No screen holds the settings of several object types.
- The list of the settings stands at the left, 240 px wide, with the title "Settings": one item per setting, with its name only, and the open setting is highlighted. The open setting stands at the right, with its name as the title. The first setting is open when the user opens the screen. The list stays when there is one setting. Each setting has its own address. On a phone the list and the setting are two pages ("Phone").
- The settings in the list stand in groups with a title when the feature pack gives the groups. A single group has no title.
- A description of a setting only when the feature pack gives its text: under the title of the open setting, and on a phone under its name in the list.
- The open setting is a stack of cards, one per group of settings. It is not an object page: the tabs of "Object page" do not apply to it.
- The account setting "Audit log" holds the log of every change in the account, with filters by user, object type, action and date. Each object keeps its own Activity.
- Each group of settings is a card: its title, a sentence on what the settings change only when the feature pack gives its text, the fields as in a form.
- A group that is a list of things the user declares (custom attributes, webhooks) is a card with its title, the create action at the top right, and the list as "List" says. Its rows open the edit dialog or their own page. It has no Save footer, and it takes the full width at the right of the list of settings.
- A setting has no Save button: a change applies at once. A card has "Save" only when the feature pack asks for it, for example when one change touches a very large number of objects.
- A switch, a select and a radio group save when the user changes them. A text or number field saves when the user leaves it or presses Enter.
- A toast says that the change is saved ("Notifications"). When a save fails, a switch, a select or a radio group returns to the saved value, a text or number field keeps what the user typed, and the error shows under the control.
- A change that needs a confirmation asks before it saves ("Confirm"). Cancel returns the saved value.
- When the feature pack asks for "Save", it stands in the footer of the card, disabled until a field changes; after a change, "Discard" and "Save". One Save covers the whole card.
- A dialog that opens from a setting (add or edit a custom attribute, a webhook) keeps its own buttons.
- The last card of a setting is "Danger zone" when the setting has irreversible actions: its title, a sentence when the pack gives it, and each action as a destructive button at the right. Each action asks for confirmation, as "Confirm" says.

## Timeline

Use for: anything that happened, happens or will happen to one object in order: its status model (the steps of a process, done, current and next), its history (the changes, who made them and when), the notifications sent about it, its versions.

- A sequence of one object MUST be a timeline, never a table. A table is for a list of many objects or entries that the user searches, filters and sorts across objects; the history of one object is not.
- The timeline is the content of a card on the object page. The card title says what it shows ("Status", "Activity"), with at most one action at the top right of the card.
- One entry per step or event, top to bottom. Each entry has a marker on a vertical line that joins the entries, a title, and one line under it: when and who, "Nov 20, 2026, 09:14 · by Anna Petrova". What changed, when the feature pack asks for it, goes under that line.
    - A change by a machine names its API client, followed by the badge "API client": "· by svc-crm-sync" + API client.
    - A change that the product makes by itself says "· automatic".
    - The time is in the user's time zone, as everywhere in the product, with no zone shown.
- The order:
    - A process runs in the order of its steps: the first step at the top, the next steps below the current one.
    - A history that only grows shows the newest entry at the top.
- The state of a step shows in its marker:
    - **Done:** a filled marker with a check, the title, when and who.
    - **Current:** a marker with a spinner, the title with " — in progress", the start and how long it usually takes ("Started 12 min ago · usually takes up to 24 h"), and the badge "In progress".
    - **Next:** an empty marker and the title only, muted. No time, no actor.
    - **Failed:** a destructive marker, the title, what failed and what to do next, as "States" says.
    - **An entry of a history:** a plain marker. The entry is done by definition, so it has no state.
- A past entry shows its date and time. Only the current step shows a relative time ("12 min ago").
- A long history shows its newest 20 entries and loads 20 more with "Show older" at the end. It has no pages.
- While it loads, the card shows three placeholder entries: a marker and two lines each. An empty timeline shows one muted line in the card, the text the feature pack gives. A failure follows "States".
- An entry that the product writes has no edit and no delete: the timeline shows no control on an entry.

## Create

- Create MUST be a page, not a dialog.
- **Form** (up to about 10 fields): the page title "Create <object>", with no actions → one card without a title → the fields, short pairs in two columns, long fields across the full width → Cancel and Create at the bottom right.
- **Sections** (a long form): each section has a title, then its fields as in a form, with a separator between sections. A section description only when the feature pack gives its text.
- **Wizard**: only when a later step depends on an earlier choice, or the user must review before the object is created. A stepper on top: each step with its number and title, a check on a done step, the current step marked → the step title and "Step N of M" → the fields → Cancel, Back (disabled on step 1) and "Next: <step>". The last step is a review of the values with Create.
- A field is required by default and has no mark: no "Required", no asterisk. A control that always has a value (a radio group, a select with a default, a checkbox) has no mark either. Only a field that may stay empty says "(optional)" after its label.
- A choice whose options have descriptions in the feature pack shows each option with its title and description. A value that the product sets (a name made from other fields) is shown as text, never as a disabled input.
- An option that the user turns on is one control with the name of the option right beside it, at its right. The name is the label of the control: a click on it turns the option on or off, and no other label ("On", "Active") stands there. The explanation, only when the feature pack gives it, stands under the name. A field that belongs to the option (its level) stands under it and shows only while the option is on. The control is a checkbox where a button saves the change: a create form, an edit dialog, a setting with "Save". It is a switch where the change applies at once: a setting with no "Save".
- A choice from a fixed list of values (a country, a currency) is a select. On a phone it is the system's own picker.
- A choice of existing objects depends on what the user needs to tell them apart:
    - by the name and the ID only (assign customers): a select with a search on the server, single or multiple. A multiple select shows each chosen value as a tag; the tags wrap, and the field grows;
    - by more, so the user filters (catalog items by their type): a dialog with a search, the filters and a list with checkboxes.
- The value decides the control. A form uses only the controls that its fields need:
    - a short text is a text field; a long text is a text area across the full width;
    - a number is a field with minus and plus buttons. A number with a unit or a currency is a field without these buttons: the unit or the currency code stands in the field, and the user does not type it;
    - a date is chosen in the calendar of the design system, which opens from the field, never in the calendar of the browser, also on a phone. The field shows the date in the format of "General" ("Dec 31, 2026");
    - several choices from a short fixed list are a group of checkboxes, all visible. From a long list, they are a multiple select;
    - several values that the user makes up are tags typed into one field. When the values exist already, the control is a multiple select;
    - a list that the user builds is a set of rows: each row has the same fields and a button that removes it. The button that adds a row stands under the last one.
- A form has no switch and no slider. It has no file field until the design system has one.
- An error shows on its field, with the message under the control. The message says what to do: "Enter the legal name.". Errors show after the first Create or Save, then follow what the user types.

## Import

- Import MUST be a page, as Create is: the page title "Import <objects>" → the file → the check, when the feature pack asks for one: the rows with their differences and errors → Cancel and Import at the bottom right.
- The table of the check takes the full width ("General").
- Import runs as an action that runs on ("Notifications"): a toast when it starts, and one when it ends, with "Show failed" when rows failed.

## Edit

- Edit MUST be a dialog: the editable fields of one card, grouped as on the card, the same fields as on the create page. A description under its title only when the feature pack gives its text.
- A long dialog scrolls its body; the title and the buttons stay.
- A save that the product refuses shows an alert at the top of the dialog, with the reason and one action (Reload). The dialog stays open and keeps what the user typed.

## Confirm

- A destructive or irreversible action MUST ask for confirmation in a dialog. The title is the question ("Archive Globex Media GmbH?"). The text says what happens and what stays. The confirm button repeats the action ("Archive customer"), in the destructive style.
- A reversible action that needs a confirmation (Reactivate) uses the same dialog, with the default style.
- When the feature pack gives what the action changes (an amount, the objects affected), the text says it in plain words, with the values.
- A checkbox that the user ticks before the confirm button works ("I understand that this can't be undone") only when the feature pack asks for special attention to this confirmation.

## States

Every screen shows each state that applies to it. A state never shows a raw message of the server.

- **Loading a list:** the page title, the toolbar and the column heads as they are; each row a placeholder in the shape of its cells. No pagination until the rows come.
- **Loading an object:** placeholders for the name and the object actions; the tabs with their names; the main card with placeholder rows, a label and a value each. No status until it comes.
- **No objects yet:** in place of the toolbar and the table, one dashed area: an icon, "No <objects> yet", the text the feature pack gives, the primary action ("Create <object>") when the list has one, the list actions that make objects ("Import <objects>"), and "Ask agent". The primary action of the page title stays.
- **No results:** the toolbar with the search and the filters as the user set them, and the column heads; in the table body, "No <objects> match your filters", "Try a different search or clear the filters." and "Clear filters". The pagination says "0 of <total> row(s) shown."
- **Not found:** in place of the page, centered: "<Object> not found", "It may have been deleted, or the link is wrong. ID <id>", and "Go to <objects>". The last crumb is "Not found". An object of another account gets the same answer.
- **No access:** centered: "You don't have access to this <object>", "Access is managed by your account administrator.", "Request access" (primary) and "Go back".
- **Failed to load:** the failure shows where it happened, and the rest of the page works. A card that failed keeps its title and its action, and shows a destructive alert: "Couldn't load <what>", "The service didn't respond. Your data is safe — try again in a moment." and "Try again".

## Impersonation

While an operator works as another user (support access, "Log in as"), every page shows the impersonation banner.

- The banner stands across the full width at the very top, above the navigation and the page, in the warning color. The rest of the app moves down under it; nothing covers it.
- It says "You are impersonating <name> (<email>)", the name and the email in bold, with an eye icon at the left.
- Its one action, at the right, is "Exit impersonation", with a log-out icon. It ends the session as the other user and returns to the operator's own account, with the toast "Impersonation ended.".
- The banner cannot be closed or hidden while the impersonation lasts.

## Notifications

A notification (a toast) tells the result of an action that the user started. It shows at the bottom right, over the page, and goes away by itself.

- **An action that ends at once** (create, save, archive, reactivate, delete): one toast when it is done, in the past tense, with the object: "Customer created.", "Customer archived.". A save with no change says "No changes to save."
- **An action that runs on** (an export, a bulk action, a job of the platform): one toast when it starts, saying that it runs, and one when it ends, with the result and at most one action to see it ("Download", "Show failed"). A bulk action also shows its progress card on the list, as "Bulk operation in progress" says.
- **A failure:** an error toast with what failed and what to do next, when the screen has no place for it. A form shows its errors on the fields, and an edit dialog shows a refused save in its alert; a toast does not replace them.
- A toast holds one sentence and at most one action, and never a raw message of the server.
- No toast for a result that the screen already shows in place, such as a filter, a sort or a tab.
- Work that the user did not start (a scheduled run, an automatic retry, a sync) shows no toast and no card. It goes to the Activity of the object it changed, as "· automatic" ("Timeline").

## Phone

On a screen narrower than 1024 px:

- A top bar holds the menu and the name of the page. The page title follows, with the primary action as an icon button (+).
- A bottom bar holds the switch between the chat and the platform, at the full width: two segments, each with an icon and a label, Chat then Platform. One screen shows at a time; the bottom bar stands under both. The top bar has no switch.
- A page that has a parent page shows a back arrow before its title. It opens the previous step of the breadcrumbs ("Navigation"). A page opened from the menu has no arrow. A create form has no arrow: its Cancel leads back. The menu button stays in the top bar on every page.
- The settings are two pages: the list of the settings, then the setting. In the list, each setting is an item of its own, with its name and a chevron, not one card for all. The back arrow of the setting opens the list.
- A list shows its objects as items in one card: the name, "ID <id> · <secondary text>", the status and a chevron. The search takes the full width, the filters stand under it, and "Load more" replaces the pagination. A list on a phone has no selection and no bulk action.
- An object page shows one action, and "⋯" for the others. The tabs scroll sideways. In a card, each label stands above its value.
- A form has one column. Its buttons take the full width at the bottom: the primary action, then "Cancel" under it.
