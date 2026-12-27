import { useRef, useState } from 'react';
import { Copy, ExternalLink, Film, Image as ImageIcon, Layers, Trash2, Upload } from 'lucide-react';
import { EmptyState, QueryError, useAdminAction, useFilteredItems, useRowSelection, useSearch } from '@okjt/dashboard';
import { notifyError, notifySuccess } from '@okjt/ui';
import api, { errorMessage } from '../lib/api';
import { mediaUrl } from '../lib/media';
import { IMAGE_ACCEPT, uploadFile, useMedia } from './fields';
import { Page } from './parts';

/** Everything uploaded: pick a picture or clip, and the bar copies its address, opens or deletes it. */
export default function Media() {
  const query = useMedia();
  const { searchQuery } = useSearch();
  const all = query.data ?? [];
  const files = useFilteredItems(all, searchQuery, (f, q) => f.filename.toLowerCase().includes(q));
  const input = useRef(null);
  const [uploading, setUploading] = useState(0);

  const remove = useAdminAction((path) => api.delete('/upload', { data: { path } }), {
    confirm: { title: 'Delete this file?', message: 'Pages that use it will show an empty space until another is chosen.', confirmLabel: 'Delete' },
    success: 'File deleted',
    invalidate: [['/media']],
  });

  const upload = async (list) => {
    const chosen = [...(list ?? [])];
    setUploading(chosen.length);
    for (const file of chosen) {
      try { await uploadFile(file); } catch (err) { notifyError(errorMessage(err, `${file.name} didn’t upload.`)); }
      setUploading((n) => n - 1);
    }
    query.refetch();
  };

  const copy = async (path) => {
    try { await navigator.clipboard.writeText(`/storage/${path}`); notifySuccess('Address copied'); } catch { notifyError('Copy didn’t work. Open the file and copy its address there.'); }
  };

  const pick = useRowSelection(files, (f) => ({
    label: f.filename,
    actions: [
      { id: 'copy', label: 'Copy Address', icon: Copy, onClick: () => copy(f.path), variant: 'secondary' },
      { id: 'open', label: 'Open', icon: ExternalLink, onClick: () => window.open(mediaUrl(f.url), '_blank', 'noopener') },
      { id: 'delete', label: 'Delete', icon: Trash2, variant: 'danger', onClick: () => remove.run(f.path) },
    ],
  }), { rowId: (f) => f.path });

  const total = all.reduce((sum, f) => sum + (f.size || 0), 0);
  const add = { label: 'Upload', icon: Upload, onClick: () => input.current?.click() };
  const kinds = [
    { id: 'all', label: 'All Files', icon: Layers, test: () => true },
    { id: 'pictures', label: 'Pictures', icon: ImageIcon, test: (f) => f.type === 'image' },
    { id: 'clips', label: 'Clips', icon: Film, test: (f) => f.type === 'video' },
  ];
  return (
    <Page
      title="Media Library"
      description="Uploaded pictures are resized and converted to WebP, so pages stay light."
      stats={[
        { label: 'Files', value: query.data?.length ?? '—' },
        { label: 'Pictures', value: query.data ? all.filter(kinds[1].test).length : '—' },
        { label: 'Space used', value: query.data ? `${(total / 1024 / 1024).toFixed(1)} MB` : '—' },
      ]}
      search="Search files"
      onSectionChange={pick.clear}
      selection={pick.selection}
      actions={[{ ...add, id: 'upload', label: uploading ? `Uploading ${uploading}…` : 'Upload', variant: 'secondary', disabled: uploading > 0 }]}
      sections={kinds.map((kind) => ({
        id: kind.id, label: kind.label, icon: kind.icon, count: query.data ? all.filter(kind.test).length : undefined,
        render: () => {
          const shown = files.filter(kind.test);
          if (query.isError) return <QueryError what="the media library" onRetry={query.refetch} error={query.error} />;
          if (query.isLoading || !shown.length) return <EmptyState loading={query.isLoading} icon={ImageIcon} searchQuery={searchQuery} message="Nothing here yet." action={add} />;
          return (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {shown.map((f) => {
                const on = pick.table.selectedId === f.path;
                return (
                  <li key={f.path}>
                    <button type="button" aria-pressed={on} onClick={() => pick.table.onSelect(on ? null : f.path)}
                      className={`block w-full overflow-hidden rounded-xl border text-left transition-colors ${on ? 'border-accent ring-1 ring-accent' : 'border-line hover:border-line-strong'}`}>
                      <span className="block aspect-[4/3] bg-tone-50">
                        {f.type === 'video'
                          ? <video src={mediaUrl(f.url)} className="h-full w-full object-cover" muted preload="metadata" />
                          : <img src={mediaUrl(f.url)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                      </span>
                      <span className="block px-3 py-2">
                        <span className="block truncate text-xs text-body" title={f.filename}>{f.filename}</span>
                        <span className="block text-xs text-tone-500">{f.size_formatted}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          );
        },
      }))}
    >
      <input ref={input} type="file" multiple hidden accept={`${IMAGE_ACCEPT},video/mp4`} onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
    </Page>
  );
}
