const { getSupabase } = require('./supabaseClient');

const PAGE_SIZE = 1000;

const getCollection = async (name) => {
  const supabase = getSupabase();
  const rows = [];
  let from = 0;

  for (;;) {
    const { data, error } = await supabase
      .from('app_records')
      .select('id, data')
      .eq('collection', name)
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`Could not read ${name}: ${error.message}`);
    }

    rows.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return rows.map((row) => ({ ...(row.data || {}), id: row.id }));
};

const chunk = (items, size) => {
  const parts = [];
  for (let i = 0; i < items.length; i += size) {
    parts.push(items.slice(i, i + size));
  }
  return parts;
};

const saveCollection = async (name, items) => {
  if (!Array.isArray(items)) {
    throw new Error(`Data for ${name} must be an array`);
  }

  const supabase = getSupabase();
  const rows = items.map((item) => ({
    collection: name,
    id: String(item.id),
    data: item
  }));

  const existing = await getCollection(name);
  const keep = new Set(rows.map((row) => row.id));
  const toDelete = existing.map((row) => String(row.id)).filter((id) => !keep.has(id));

  for (const part of chunk(rows, 500)) {
    const { error } = await supabase
      .from('app_records')
      .upsert(part, { onConflict: 'collection,id' });
    if (error) {
      throw new Error(`Could not save ${name}: ${error.message}`);
    }
  }

  for (const part of chunk(toDelete, 100)) {
    const { error } = await supabase
      .from('app_records')
      .delete()
      .eq('collection', name)
      .in('id', part);
    if (error) {
      throw new Error(`Could not update ${name}: ${error.message}`);
    }
  }
};

module.exports = { getCollection, saveCollection };
