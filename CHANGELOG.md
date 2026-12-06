# Changelog

## v1.0.4

- Updated README's *Other plugins* section with descriptions and links for [DraftPunk](https://github.com/christefano/DraftPunk), [HmmYeah](https://github.com/christefano/HmmYeah), [KanDo](https://github.com/christefano/KanDo), [LoveTheme](https://github.com/christefano/LoveTheme), and [TimeLord](https://github.com/christefano/TimeLord).
- The folder description box shows on the project overview page only. It used to show on every project page (first board pages, then task pages too). It sits above the project description, in Kanboard's own overview, so every skin draws it with the page.
- On a project page the folder badge sits inline after the project name in the page title. It used to float at the far right and wrapped the view tabs on narrow screens.
- Adds each visible folder to the KanDo command palette through the `kando:commands` hook. Nothing changes without KanDo.
- Text in the folder lists and the settings and folder access tables is the same size as the text around it. It was 80% to 90%, and Kanboard shrinks tables to 90%. The count badge stays small.
- The folder and project rows look like Kanboard's own project rows: flat, with thin separators and core's stripes and hover. Nested rows step in a little, with a guide line.
- Adds an *Expand all* and *Collapse all* button next to *Sort*. It opens or closes every folder at every depth, and your choice is remembered like a single click.
- Folders now work on pages a skin draws after load. Before, a skin could leave them without open and closed memory.
- Tested up to Kanboard 1.2.58.

## v1.0.3

- Added Workspaces as a folder term. The labels use workspace or workspaces as appropriate, and the folder pages use /workspaces.

## v1.0.2

- Folder pages now use the term an admin picks for folders in their address, so with "Spaces" a folder opens at `/spaces/5` and *My spaces* at `/spaces`. A term with two words uses a hyphen (`/project-groups/5`). The `/folders` and `/folders/5` addresses still work, so saved links don't break.

## v1.0.1

- Added screenshots.
- Added a *View folder* link to the folder's bar.
- Updated the breadcrumb in the heading of a folder page with links showing the folder name and its parent folder (if any)
- A project's sidebar has a *View folder* link to the folder the project is in, left out for anyone but an admin when that folder (or one above it) is hidden, since a hidden folder's page isn't found for them
- Hidden folders are hidden from everyone but admins. A hidden folder, its subfolders, and their projects are hidden from *My folders*, the folder pages, the notes pages, any select menus, the attention strip, BigBoard's group switcher and "Selected projects" list (through a new `bigboard:projects:ids` hook that a BigBoard with that hook calls), and the dashboard's *My projects*, *My tasks*, *My subtasks*, and *Overview* lists. The project badge, folder message, and sidebar links are hidden to everyone but admins, a project in a hidden folder has no *Edit folder* page for anyone but an admin, and the API's folder key can't be changed on one.
- mrsuner's BigBoard fork, which looks for the PortfolioDashboard plugin's model, now displays SortaFolders' folders thanks to a class alias. It gets skipped if a plugin called "PortfolioDashboard" is installed.
- Fixed the "Not moved in 30 days" tab not working with SQLite (so it was never dimmed).
- Added CSRF lisks so a filter tab is now saved only when the address carries Kanboard's reusable CSRF token. A filter without the token applies to that page view and isn't saved, so a link on another site can't change a user's saved tab. This covers *My folders*, *My projects*, *My tasks*, and *My subtasks*.
- Added the `projectPaths()` helper, which gives BusyBee the folder path of a project outside its page.
- Added tests: saved filter token, a closed blocker, a finished subtask, a task that moved recently, and BigBoard's label.
- BigBoard's "Ungrouped projects" menu is now "Unsorted projects" with the term an admin sets for folders (e.g. "Unsorted folders").
- Saving a project's folder on its *Edit folder* page opens that folder right away.

## v1.0.0

First initial release.
