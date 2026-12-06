<?php

namespace Kanboard\Plugin\SortaFolders\Model;

use Kanboard\Core\Base;
use Kanboard\Plugin\SortaFolders\Helper\FolderHelper;

/**
 * Answers the project data hooks another interface may call (`kanbox:project:folders`, `kanbox:projects:hidden`).
 * Nothing calls them unless such an interface is on, so the listeners stay unused otherwise. The hide rule is the
 * classic one: the folder model's own viewer methods decide.
 */
class ListenerModel extends Base
{
    /**
     * The folders that hold at least one of the given projects, and the folders above them, minus the ones the
     * signed-in user may not see. Each row's project_ids lists the given projects in that folder alone.
     */
    public function folders(array $projectIds)
    {
        $model = $this->sortaFolderModel;
        $all = $model->getAll();
        $hidden = $model->getViewerHiddenIds();
        $given = array_flip(array_map('intval', $projectIds));
        $held = array();

        foreach ($model->getAssignments() as $projectId => $folderId) {
            if (isset($given[(int) $projectId]) && ! isset($hidden[(int) $folderId])) {
                $held[(int) $folderId][] = (int) $projectId;
            }
        }

        // The folders above a folder that holds a project come along, so the list can draw the tree.
        $keep = array();

        foreach (array_keys($held) as $folderId) {
            for ($id = $folderId, $guard = 0; $id > 0 && isset($all[$id]) && $guard < 10; $guard++) {
                if (! isset($hidden[$id])) {
                    $keep[$id] = true;
                }

                $id = (int) $all[$id]['parent_id'];
            }
        }

        $icon = $this->helper->sortaFolders->icon();
        $icon = strpos($icon, 'fa-') === 0 ? $icon : 'fa-'.$icon;
        $terms = FolderHelper::getTerms();
        $term = $terms[$this->helper->sortaFolders->getTermKey()][1];
        $rows = array();

        foreach ($all as $id => $folder) {
            if (isset($keep[$id])) {
                $rows[] = array(
                    'id' => (int) $id,
                    'name' => (string) $folder['name'],
                    'parent_id' => isset($keep[(int) $folder['parent_id']]) ? (int) $folder['parent_id'] : 0,
                    'position' => (int) $folder['position'],
                    'icon' => $icon,
                    'project_ids' => isset($held[$id]) ? $held[$id] : array(),
                    'term' => $term,
                );
            }
        }

        return $rows;
    }

    /**
     * One command per folder the user can see, for the KanDo command palette (`kando:commands`). The folder tree comes
     * from folders(), so a hidden folder never shows. The id is `sortafolders.folder-<id>`. The title is the path from
     * the top folder, so two folders with the same name stay apart. Same page the sidebar link opens.
     */
    public function commands(array $user)
    {
        $folders = $this->folders($this->projectPermissionModel->getActiveProjectIds((int) $user['id']));
        $byId = array();

        foreach ($folders as $folder) {
            $byId[$folder['id']] = $folder;
        }

        $commands = array();

        foreach ($folders as $folder) {
            $path = array($folder['name']);

            for ($parent = $folder['parent_id'], $guard = 0; $parent > 0 && isset($byId[$parent]) && $guard < 10; $guard++) {
                array_unshift($path, $byId[$parent]['name']);
                $parent = $byId[$parent]['parent_id'];
            }

            $commands[] = array(
                'id' => 'sortafolders.folder-'.$folder['id'],
                'title' => implode(' / ', $path),
                'group' => ucfirst($folder['term']),
                'icon' => preg_replace('/^fa-/', '', $folder['icon']),
                'url' => $this->helper->url->to('FolderController', 'show', array('plugin' => 'SortaFolders', 'folder_id' => $folder['id'])),
                'keywords' => array($folder['term'], 'folder'),
            );
        }

        return $commands;
    }

    /** Projects in a folder the signed-in user may not see. */
    public function hidden()
    {
        return array_map('intval', $this->sortaFolderModel->getHiddenProjectIds());
    }
}
