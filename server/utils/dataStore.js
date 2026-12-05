const { getCollection, saveCollection } = require('./records');

const getUsers = () => getCollection('users');
const saveUsers = (users) => saveCollection('users', users);

const getCategories = () => getCollection('categories');
const saveCategories = (categories) => saveCollection('categories', categories);

const getDresses = () => getCollection('dresses');
const saveDresses = (dresses) => saveCollection('dresses', dresses);

const getAdminUsers = () => getCollection('admin_users');
const saveAdminUsers = (admins) => saveCollection('admin_users', admins);

const getComments = () => getCollection('comments');
const saveComments = (comments) => saveCollection('comments', comments);

const getUserTags = () => getCollection('user_tags');
const saveUserTags = (tags) => saveCollection('user_tags', tags);

const getPasswordResets = () => getCollection('password_resets');
const savePasswordResets = (resets) => saveCollection('password_resets', resets);

const ensureFilesExist = async () => {};

module.exports = {
  getUsers,
  saveUsers,
  getCategories,
  saveCategories,
  getDresses,
  saveDresses,
  getAdminUsers,
  saveAdminUsers,
  getComments,
  saveComments,
  getUserTags,
  saveUserTags,
  getPasswordResets,
  savePasswordResets,
  ensureFilesExist
};
