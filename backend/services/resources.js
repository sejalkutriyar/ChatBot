export async function searchResources({ query, filters }) {
  const q = (query || '').toString().toLowerCase();
  const corpus = [
    { id: 'res1', title: 'Course Syllabus', type: 'document', url: '/docs/syllabus.pdf' },
    { id: 'res2', title: 'Week 1 Slides', type: 'slides', url: '/docs/week1.pdf' },
    { id: 'res3', title: 'Accessibility Services', type: 'link', url: 'https://example.edu/accessibility' }
  ];
  const results = corpus.filter(r => !q || r.title.toLowerCase().includes(q));
  return applyFilters(results, filters);
}

function applyFilters(list, filters) {
  if (!filters) return list;
  let out = list;
  if (filters.type) out = out.filter(x => x.type === filters.type);
  return out;
}


