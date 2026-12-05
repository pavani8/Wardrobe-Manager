const { PREDEFINED_CATEGORIES, PREDEFINED_COLORS, PREDEFINED_TAGS } = require('./predefinedData');
const { getCollection, saveCollection } = require('./records');

const DEFAULT_SEASONS = ['Spring', 'Summer', 'Fall', 'Winter', 'All Season'];
const DEFAULT_OCCASIONS = ['Casual', 'Formal', 'Party', 'Work', 'Sport', 'Wedding', 'Other'];
const CONFIG_ID = 'default';

const getDefaultConfig = () => ({
  categories: PREDEFINED_CATEGORIES,
  colors: [...PREDEFINED_COLORS],
  tags: [...PREDEFINED_TAGS],
  seasons: [...DEFAULT_SEASONS],
  occasions: [...DEFAULT_OCCASIONS]
});

const getConfig = async () => {
  const rows = await getCollection('app_config');
  const stored = rows.find((row) => row.id === CONFIG_ID);

  if (!stored) {
    const defaults = getDefaultConfig();
    await saveCollection('app_config', [{ id: CONFIG_ID, ...defaults }]);
    return defaults;
  }

  const { id, ...config } = stored;
  return { ...getDefaultConfig(), ...config };
};

const saveConfig = async (config) => {
  await saveCollection('app_config', [{ id: CONFIG_ID, ...config }]);
};

const getPredefinedCategories = async () => (await getConfig()).categories;
const getPredefinedColors = async () => (await getConfig()).colors;
const getPredefinedTags = async () => (await getConfig()).tags;
const getPredefinedSeasons = async () => (await getConfig()).seasons;
const getPredefinedOccasions = async () => (await getConfig()).occasions;

module.exports = {
  getConfig,
  saveConfig,
  getDefaultConfig,
  getPredefinedCategories,
  getPredefinedColors,
  getPredefinedTags,
  getPredefinedSeasons,
  getPredefinedOccasions
};
