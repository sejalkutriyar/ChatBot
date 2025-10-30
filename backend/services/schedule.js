export async function lookupSchedule({ courseId, timeRange }) {
  const now = new Date();
  const sample = [
    { course_id: courseId || 'COURSE101', title: 'Lecture', due: addDays(now, 1) },
    { course_id: courseId || 'COURSE101', title: 'Quiz 1', due: addDays(now, 2) },
    { course_id: courseId || 'COURSE101', title: 'Assignment', due: addDays(now, 5) }
  ];
  return sample.map(x => ({ ...x, due: x.due.toISOString() }));
}

function addDays(d, n) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}


