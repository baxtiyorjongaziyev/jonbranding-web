// A transfer to Studio is not an editorial update. After the first edit,
// the publication field and Sanity's revision date take over as usual.
const untouchedImport = 'defined(originalDate) && _createdAt == _updatedAt';
export const blogDates = `
  "publishedAt": select(${untouchedImport} => originalDate, publishedAt),
  "updatedAt": select(${untouchedImport} => originalDate, _updatedAt)
`;
