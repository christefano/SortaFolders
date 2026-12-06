(function () {
    var KEY = 'sortafolders-closed';

    function read() {
        try {
            var value = JSON.parse(window.localStorage.getItem(KEY) || '[]');
            return Array.isArray(value) ? value : [];
        } catch (e) {
            return [];
        }
    }

    function write(value) {
        try {
            window.localStorage.setItem(KEY, JSON.stringify(value));
        } catch (e) {}
    }

    function init() {
        var closed = read();
        var nodes = document.querySelectorAll('.sortafolders-tree details[data-folder]');

        Array.prototype.forEach.call(nodes, function (node) {
            var id = node.getAttribute('data-folder');

            // init() runs again on ajaxComplete, so a folder that is already wired is skipped.
            if (node.hasAttribute('data-sf-ready')) {
                return;
            }

            node.setAttribute('data-sf-ready', '1');

            if (closed.indexOf(id) !== -1) {
                node.removeAttribute('open');
            }

            node.addEventListener('toggle', function () {
                var current = read().filter(function (item) {
                    return item !== id;
                });

                if (!node.open) {
                    current.push(id);
                }

                write(current);
                syncToggleAll();
            });
        });

        initToggleAll(nodes);
    }

    var toggleAll = null;
    var allNodes = [];

    // One button: "Collapse all" while any folder is open, "Expand all" once every folder is closed.
    function syncToggleAll() {
        if (!toggleAll) {
            return;
        }

        var anyOpen = allNodes.some(function (node) {
            return node.open;
        });
        var icon = toggleAll.querySelector('i');
        var which = anyOpen ? 'collapse' : 'expand';

        toggleAll.setAttribute('aria-expanded', anyOpen ? 'true' : 'false');
        toggleAll.setAttribute('aria-label', toggleAll.getAttribute('data-' + which + '-tip').replace(/\.$/, ''));
        toggleAll.setAttribute('title', toggleAll.getAttribute('data-' + which + '-tip'));
        toggleAll.querySelector('span').textContent = toggleAll.getAttribute('data-' + which + '-label');
        icon.className = 'fa fa-' + (anyOpen ? 'compress' : 'expand') + ' fa-fw';
    }

    function initToggleAll(nodes) {
        toggleAll = document.querySelector('.sortafolders-toggle-all');
        allNodes = Array.prototype.slice.call(nodes);

        if (!toggleAll || allNodes.length === 0) {
            return;
        }

        toggleAll.hidden = false;
        syncToggleAll();

        if (toggleAll.hasAttribute('data-sf-ready')) {
            return;
        }

        toggleAll.setAttribute('data-sf-ready', '1');

        // Each folder's own toggle listener saves the choice, so it survives a reload.
        toggleAll.addEventListener('click', function () {
            var open = toggleAll.getAttribute('aria-expanded') !== 'true';

            allNodes.forEach(function (node) {
                node.open = open;
            });

            syncToggleAll();
        });
    }

    // The folder message on a project's pages opens and closes the same way, and one choice covers every project in the folder.
    function initMotd() {
        var key = 'sortafolders-motd-closed';
        var notes = document.querySelectorAll('details.sortafolders-motd[data-motd]');

        function list() {
            try {
                var value = JSON.parse(window.localStorage.getItem(key) || '[]');
                return Array.isArray(value) ? value : [];
            } catch (e) {
                return [];
            }
        }

        Array.prototype.forEach.call(notes, function (note) {
            var id = note.getAttribute('data-motd');

            if (list().indexOf(id) !== -1) {
                note.removeAttribute('open');
            }

            note.addEventListener('toggle', function () {
                var current = list().filter(function (item) {
                    return item !== id;
                });

                if (!note.open) {
                    current.push(id);
                }

                try {
                    window.localStorage.setItem(key, JSON.stringify(current));
                } catch (e) {}
            });
        });
    }

    // Kanboard has no hook right under "Edit project", so the project sidebar items are moved there: "Edit folder", then "View folder".
    function moveProjectItem() {
        var items = document.querySelectorAll('.sidebar li[data-sortafolders="project-item"], .sidebar li[data-sortafolders="project-folder-link"]');

        if (!items.length) {
            return;
        }

        // Shown again whether or not "Edit project" is found, so the items can't stay hidden.
        for (var n = 0; n < items.length; n++) {
            items[n].classList.add('sortafolders-placed');
        }

        var links = document.querySelectorAll('.sidebar li > a');

        for (var i = 0; i < links.length; i++) {
            var href = links[i].getAttribute('href') || '';

            if (/\/project\/\d+\/edit(\?|$)|controller=ProjectEditController/.test(href)) {
                var anchor = links[i].parentNode;

                for (var m = 0; m < items.length; m++) {
                    anchor.parentNode.insertBefore(items[m], anchor.nextSibling);
                    anchor = items[m];
                }

                return;
            }
        }
    }

    // The avatar menu has no hook around "Projects management": "My folders" goes above it, "Folders management" below.
    function moveUserMenuItem() {
        var first = document.querySelector('li[data-sortafolders="user-menu-first"]');
        var after = document.querySelector('li[data-sortafolders="user-menu-after"]');

        if (!first) {
            return;
        }

        var links = document.querySelectorAll('.dropdown li > a');

        for (var i = 0; i < links.length; i++) {
            var href = links[i].getAttribute('href') || '';

            if (/controller=ProjectListController&action=show\b|\/projects(\?|$)/.test(href) && links[i].parentNode.parentNode === first.parentNode) {
                var li = links[i].parentNode;
                li.parentNode.insertBefore(first, li);

                if (after) {
                    li.parentNode.insertBefore(after, li.nextSibling);
                }

                return;
            }
        }
    }

    // The "+" menu has no hook between "New project" and "New personal project", so "New folder" is moved
    // in front of the personal item (the one with the lock icon). Without one it stays where the hook put it.
    function moveCreationItem() {
        var item = document.querySelector('li[data-sortafolders="creation-item"]');

        if (!item) {
            return;
        }

        var lock = item.parentNode.querySelector('li > a > .fa-lock');

        if (lock) {
            var personal = lock.parentNode.parentNode;
            personal.parentNode.insertBefore(item, personal);
        }
    }

    // The dashboard tabs: "New folder" sits after "New personal project", like the "+" menu.
    function moveTabItem() {
        var item = document.querySelector('li[data-sortafolders="tab-item"]');

        if (!item) {
            return;
        }

        var lock = item.parentNode.querySelector('li > a > .fa-lock');

        if (lock) {
            var personal = lock.parentNode.parentNode;
            personal.parentNode.insertBefore(item, personal.nextSibling);
        }
    }

    // The dashboard tabs: the folders link sits right after "Project management".
    function moveTabFolders() {
        var item = document.querySelector('li[data-sortafolders="tab-folders"]');

        if (!item) {
            return;
        }

        var links = item.parentNode.querySelectorAll('li > a');

        for (var i = 0; i < links.length; i++) {
            if (/controller=ProjectListController&action=show\b|\/projects(\?|$)/.test(links[i].getAttribute('href') || '')) {
                links[i].parentNode.parentNode.insertBefore(item, links[i].parentNode.nextSibling);
                return;
            }
        }
    }

    // Runs in the page head, before the sidebar exists, so the CSS can hide the item until it is placed.
    document.documentElement.classList.add('sortafolders-js');

    function run() {
        init();
        initMotd();
        moveProjectItem();
        moveUserMenuItem();
        moveCreationItem();
        moveTabItem();
        moveTabFolders();
        watchForFolders();
    }

    // A page that draws the content after load (a skin, or Kanboard swapping content in) fires ajaxComplete, so the folders are wired then too.
    document.addEventListener('ajaxComplete', init);

    // Not every skin fires ajaxComplete, so watch for the folder list to appear for a few seconds after load.
    function watchForFolders() {
        if (typeof MutationObserver === 'undefined') {
            return;
        }

        var observer = new MutationObserver(function () {
            if (document.querySelector('.sortafolders-tree details[data-folder]:not([data-sf-ready])')) {
                init();
                observer.disconnect();
            }
        });

        observer.observe(document.documentElement, {childList: true, subtree: true});
        window.setTimeout(function () {
            observer.disconnect();
        }, 10000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
    } else {
        run();
    }
})();

// On a project page the folder badge sits inline after the project name in the page title.
(function () {
    function place() {
        // Skins that draw their own title (Redshift) place the badge themselves, so only core's title is handled here.
        var title = document.querySelector('header .title-container h1 .title');
        var badge = document.querySelector('.project-header > .sortafolders-badge');

        if (!title || !badge) {
            return false;
        }

        title.appendChild(badge);
        return true;
    }

    function run() {
        if (place() || typeof MutationObserver === 'undefined') {
            return;
        }

        var observer = new MutationObserver(function () {
            if (place()) {
                observer.disconnect();
            }
        });

        observer.observe(document.documentElement, {childList: true, subtree: true});
        window.setTimeout(function () {
            observer.disconnect();
        }, 10000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
    } else {
        run();
    }
})();
