'use client';

import { useCallback, useEffect } from 'react';
import { useEditorStore } from '@/lib/store';
import { db, updateProject } from '@/lib/db';
import { Project } from '@/types';

export function ProjectInfoPanel() {
  const project = useEditorStore((state) => state.project);
  const updateProject_store = useEditorStore((state) => state.updateProject);

  // Project is loaded by useDatabase hook in main app
  useEffect(() => {
    const initProject = async () => {
      const proj = await db.getOrCreateProject();
      if (proj && project.id === 'main' && project.title === 'New Project') {
        updateProject_store(proj);
      }
    };
    initProject();
  }, [updateProject_store, project.id, project.title]);

  const handleChange = useCallback(
    (key: keyof Project, value: string) => {
      updateProject_store({ [key]: value });
      updateProject({ [key]: value });
    },
    [updateProject_store]
  );

  const fields = [
    { key: 'title' as const, label: 'Project Title' },
    { key: 'alternativeNames' as const, label: 'Alternative Names' },
    { key: 'chineseName' as const, label: 'Chinese Name' },
    { key: 'author' as const, label: 'Author' },
    { key: 'source' as const, label: 'Source' },
  ];

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700">
      <h3 className="font-semibold text-slate-900 dark:text-white">Project Information</h3>

      <div className="space-y-3">
        {fields.map((field) => (
          <div key={field.key} className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              {field.label}
            </label>
            <input
              type="text"
              value={project[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            />
          </div>
        ))}

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Notes
          </label>
          <textarea
            value={project.notes || ''}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 text-sm rounded border dark:border-slate-600 dark:bg-slate-700 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
