'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { COLORS, GENDERS, CATEGORIES, HIDDEN_CATEGORIES, TAGS, SIZES, DEFAULT_SIZES, MAX_IMAGES } from '@/lib/constants';

const move = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
};

// Serverless hosts cap request bodies (~4.5 MB), so big photos are downscaled in the browser first.
async function shrink(file) {
  if (file.size <= 3.5 * 1024 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch { return file; }
}

// Preview URLs for newly picked files, cached so reordering doesn't recreate them.
function useObjectUrls() {
  const cache = useRef(new Map());
  useEffect(() => { const c = cache.current; return () => c.forEach(URL.revokeObjectURL); }, []);
  return f => {
    if (!cache.current.has(f)) cache.current.set(f, URL.createObjectURL(f));
    return cache.current.get(f);
  };
}

// One colour's images, in display order. Each item is an existing URL (string) or a new File.
// Tiles can be dragged to reorder; the whole block can be dragged to reorder colours.
function ColorImages({ name, items, onChange, cover, setCover, drag, setDrag, onDropColor, urlFor }) {
  const imgDrag = drag?.type === 'img' && drag.color === name;
  const blockDrag = drag?.type === 'color';

  return (
    <div
      className={`color-block ${blockDrag && drag.name === name ? 'dragging' : ''} ${blockDrag && drag.name !== name ? 'droppable' : ''}`}
      draggable
      onDragStart={e => {
        if (e.target !== e.currentTarget) return; // a tile is being dragged, not the block
        e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', name);
        setDrag({ type: 'color', name });
      }}
      onDragOver={e => blockDrag && e.preventDefault()}
      onDrop={e => { if (blockDrag) { e.preventDefault(); onDropColor(name); } }}
      onDragEnd={() => setDrag(null)}
    >
      <div className="color-block-head">
        <span className="grip" title="Drag to reorder colours">⠿</span>
        <span className="dot" style={{ background: COLORS[name] }} />{name}
      </div>
      <div className="img-grid">
        {items.map((it, i) => {
          const src = typeof it === 'string' ? it : urlFor(it);
          return (
            <div
              key={src}
              className={`img-tile ${imgDrag && drag.index === i ? 'dragging' : ''}`}
              draggable
              onDragStart={e => {
                e.stopPropagation();
                e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i));
                setDrag({ type: 'img', color: name, index: i });
              }}
              onDragOver={e => { if (imgDrag) { e.preventDefault(); e.stopPropagation(); } }}
              onDrop={e => {
                if (!imgDrag) return;
                e.preventDefault(); e.stopPropagation();
                onChange(move(items, drag.index, i)); setDrag(null);
              }}
              onDragEnd={() => setDrag(null)}
            >
              <img src={src} alt="" draggable={false} />
              <button type="button" aria-label="Remove image" onClick={() => onChange(items.filter((_, j) => j !== i))}>✕</button>
              <button type="button" className={`cover-btn ${cover === it ? 'on' : ''}`} onClick={() => setCover(it)}>{cover === it ? '★ Cover' : 'Set cover'}</button>
            </div>
          );
        })}
        {items.length < MAX_IMAGES && (
          <label className="img-add">+ Add
            <input type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              onChange={e => { onChange([...items, ...e.target.files].slice(0, MAX_IMAGES)); e.target.value = ''; }} />
          </label>
        )}
      </div>
    </div>
  );
}

export default function ProductForm({ product }) {
  const router = useRouter();
  const editing = Boolean(product);
  const urlFor = useObjectUrls();
  const [selected, setSelected] = useState(product?.colors.map(c => c.name) ?? []); // display order
  const [variants, setVariants] = useState(Object.fromEntries((product?.colors ?? []).map(c => [c.name, c.images]))); // name -> ordered items
  const [pickedCover, setPickedCover] = useState(product?.cover ?? null); // an existing URL or a File
  const [drag, setDrag] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const toggleColor = name => {
    if (selected.includes(name)) {
      setSelected(selected.filter(c => c !== name));
    } else {
      setSelected([...selected, name]);
      setVariants(v => ({ ...v, [name]: v[name] || [] }));
    }
  };
  const dropColor = target => {
    const from = selected.indexOf(drag.name);
    if (from >= 0 && drag.name !== target) setSelected(move(selected, from, selected.indexOf(target)));
    setDrag(null);
  };

  // The cover is the picked image if it's still present, otherwise the first image.
  const allItems = selected.flatMap(n => variants[n]);
  const cover = allItems.includes(pickedCover) ? pickedCover : allItems[0] ?? null;

  // Each new image is uploaded on its own (small requests work on serverless hosts), then the
  // product is saved with the resulting URLs. Uploaded files are remembered so a retry after a
  // validation error doesn't upload them twice.
  const uploaded = useRef(new Map());
  const [progress, setProgress] = useState('');

  async function upload(file) {
    if (uploaded.current.has(file)) return uploaded.current.get(file);
    const fd = new FormData();
    fd.append('file', await shrink(file));
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Upload failed (${res.status}).`);
    uploaded.current.set(file, json.url);
    return json.url;
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErrors({});
    try {
      const form = new FormData(e.target);
      const total = selected.reduce((n, name) => n + variants[name].filter(it => typeof it !== 'string' && !uploaded.current.has(it)).length, 0);
      let done = 0;
      const colors = [];
      for (const name of selected) {
        const images = [];
        for (const it of variants[name]) {
          if (typeof it === 'string') { images.push(it); continue; }
          if (!uploaded.current.has(it)) setProgress(`Uploading image ${++done} of ${total}…`);
          images.push(await upload(it));
        }
        colors.push({ name, images });
      }
      setProgress('');
      const res = await fetch(editing ? `/api/admin/products/${product.id}` : '/api/admin/products', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'), price: form.get('price'), gender: form.get('gender'), category: form.get('category'),
          description: form.get('description'), tag: form.get('tag'), sizes: form.getAll('sizes'), active: form.get('active') === 'on',
          colors, cover: typeof cover === 'string' ? cover : uploaded.current.get(cover) || ''
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setErrors(json.errors || { form: json.error || 'Something went wrong.' }); setBusy(false); return; }
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setProgress('');
      setErrors({ form: err.message || 'Network error. Please try again.' });
      setBusy(false);
    }
  }

  const Err = ({ k }) => errors[k] ? <span className="error">{errors[k]}</span> : null;

  return (
    <form className="pform" onSubmit={submit}>
      <label>Name<input name="name" defaultValue={product?.name} required maxLength={120} /><Err k="name" /></label>
      <div className="two">
        <label>Price (NPR)<input name="price" type="number" step="1" min="0" defaultValue={product?.price} required /><Err k="price" /></label>
        <label>Gender
          <select name="gender" defaultValue={product?.gender || GENDERS[0]}>{GENDERS.map(g => <option key={g}>{g}</option>)}</select>
          <Err k="gender" />
        </label>
      </div>
      <label>Category
        <select name="category" defaultValue={product?.category || ''} required>
          <option value="" disabled>Choose a category…</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}{HIDDEN_CATEGORIES.includes(c) ? ' (hidden for now)' : ''}</option>)}
        </select>
        <Err k="category" />
      </label>
      <label>Description<textarea name="description" rows={4} maxLength={2000} defaultValue={product?.description} /><Err k="description" /></label>
      <label>Tag
        <select name="tag" defaultValue={product?.tag || ''}>{TAGS.map(t => <option key={t} value={t}>{t || 'None'}</option>)}</select>
      </label>

      <fieldset>
        <legend>Sizes <small className="muted">(leave all unchecked for one-size items)</small></legend>
        <div className="color-pick">
          {SIZES.map(s => (
            <label key={s} className="color-opt">
              <input type="checkbox" name="sizes" value={s} defaultChecked={product ? product.sizes.includes(s) : DEFAULT_SIZES.includes(s)} />{s}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Colours</legend>
        <div className="color-pick">
          {Object.entries(COLORS).map(([name, hex]) => (
            <label key={name} className="color-opt">
              <input type="checkbox" checked={selected.includes(name)} onChange={() => toggleColor(name)} />
              <span className="dot" style={{ background: hex }} />{name}
            </label>
          ))}
        </div>
        <Err k="colors" />
      </fieldset>

      {selected.length > 0 && (
        <fieldset>
          <legend>Images per colour <small className="muted">(up to {MAX_IMAGES} each; JPG/PNG/WebP/AVIF/GIF, 5 MB max). Drag a colour block (⠿) to change which colour comes first, and drag images to change their order. Customers see a colour’s images when they pick it. Click “Set cover” to choose the image shown on the shop card.</small></legend>
          {selected.map(name => (
            <ColorImages key={name} name={name} items={variants[name]} urlFor={urlFor}
              onChange={v => setVariants(all => ({ ...all, [name]: v }))}
              cover={cover} setCover={setPickedCover} drag={drag} setDrag={setDrag} onDropColor={dropColor} />
          ))}
          <Err k="images" />
        </fieldset>
      )}

      <label className="check"><input type="checkbox" name="active" defaultChecked={product ? product.active : true} /> Visible in store</label>

      {errors.form && <p className="error">{errors.form}</p>}
      <div className="form-actions">
        <button className="btn" disabled={busy}>{busy ? (progress || 'Saving…') : editing ? 'Save changes' : 'Create product'}</button>
        <button type="button" className="btn ghost" onClick={() => router.push('/admin')}>Cancel</button>
      </div>
    </form>
  );
}
