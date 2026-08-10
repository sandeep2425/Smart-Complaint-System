const tokenize = (text) => {
  if (!text) return [];
  return text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2); // ignore small words
};

const getSimilarity = (tokens1, tokens2) => {
  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
};

export const groupComplaints = (complaints) => {
  const groups = [];

  complaints.forEach((c) => {
    const loc = c.location ? c.location.toLowerCase().trim() : 'unknown_loc_' + c.id;
    const cat = c.category ? c.category.toLowerCase().trim() : 'unknown_cat_' + c.id;
    const statusGroup = c.status === 'RESOLVED' || c.status === 'CLOSED' ? 'closed' : 'open';
    const tokens = tokenize(c.description);

    let foundGroup = null;
    for (let g of groups) {
      if (g.loc === loc && g.cat === cat && g.statusGroup === statusGroup) {
        const sim = getSimilarity(tokens, g.tokens);
        // If they share 40% of their meaningful words, they are likely the same issue
        if (sim >= 0.4) {
          foundGroup = g;
          break;
        }
      }
    }

    if (!foundGroup) {
      groups.push({ ...c, repeatCount: 1, groupedIds: [c.id], loc, cat, statusGroup, tokens });
    } else {
      foundGroup.repeatCount += 1;
      foundGroup.groupedIds.push(c.id);
      
      const pMap = { 'URGENT': 4, 'HIGH': 3, 'NORMAL': 2, 'LOW': 1 };
      if ((pMap[c.priority] || 0) > (pMap[foundGroup.priority] || 0)) {
         foundGroup.priority = c.priority;
      }
    }
  });

  return groups.sort((a, b) => {
    // Sort by repeatCount desc
    if (b.repeatCount !== a.repeatCount) return b.repeatCount - a.repeatCount;
    // Sort by priority
    const pMap = { 'URGENT': 4, 'HIGH': 3, 'NORMAL': 2, 'LOW': 1 };
    const pA = pMap[a.priority] || 0;
    const pB = pMap[b.priority] || 0;
    if (pB !== pA) return pB - pA;
    // Sort by date desc
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
};
