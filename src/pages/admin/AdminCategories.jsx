import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useGetCategoriesQuery } from '../../store/api/productApi';
import { useSaveCategoryMutation, useDeleteCategoryMutation, apiErrorMessage } from '../../store/api/shopApi';
import { showToast } from '../../store/uiSlice';
import { PLACEHOLDER_IMAGE } from '../../utils/catalog';
import { Button, Field, Modal, Spinner, Empty, inputClass } from './ui';

function CategoryForm({ category, onClose }) {
  const dispatch = useDispatch();
  const [save, { isLoading }] = useSaveCategoryMutation();
  const [name, setName] = useState(category?.name || '');
  const [image, setImage] = useState(category?.image || '');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await save({ id: category?.id, name, image }).unwrap();
      dispatch(showToast({ message: category ? 'Category updated' : 'Category added', type: 'success' }));
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <Modal title={category ? 'Edit category' : 'Add category'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name"><input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
        <Field label="Image URL" hint="Optional. Paste a link to an icon or photo.">
          <input className={inputClass} value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
        </Field>
        {image && <img src={image} alt="" className="w-16 h-16 object-contain rounded-lg bg-gray-50 border" onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }} />}
        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isLoading || !name.trim()}>{isLoading ? 'Saving...' : 'Save'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminCategories() {
  const dispatch = useDispatch();
  const { data: categories = [], isLoading } = useGetCategoriesQuery();
  const [remove] = useDeleteCategoryMutation();
  const [editing, setEditing] = useState(null); // null | {} (new) | category

  const handleDelete = async (c) => {
    const note = c.product_count ? ` Its ${c.product_count} product(s) will become uncategorised.` : '';
    if (!window.confirm(`Delete category "${c.name}"?${note}`)) return;
    try {
      await remove(c.id).unwrap();
      dispatch(showToast({ message: 'Category deleted', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: apiErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gray-900">Categories</h1>
        <Button onClick={() => setEditing({})}><Plus className="w-4 h-4" /> Add category</Button>
      </div>
      {isLoading ? <Spinner /> : categories.length === 0 ? <Empty>No categories yet. Add your first one.</Empty> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-3 flex items-center gap-3">
              <img src={c.image || PLACEHOLDER_IMAGE} alt="" className="w-12 h-12 object-contain rounded-lg bg-gray-50" onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }} />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">{c.name}</p>
                <p className="text-xs text-gray-500">{c.product_count} live product{c.product_count === 1 ? '' : 's'}</p>
              </div>
              <button type="button" onClick={() => setEditing(c)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Edit"><Pencil className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleDelete(c)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
      {editing && <CategoryForm category={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </div>
  );
}
