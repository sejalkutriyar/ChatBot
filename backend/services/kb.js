export async function retrieveKB({ courseId, topic }) {
  const entries = [
    { id: 'kb1', course_id: courseId || 'COURSE101', topic: topic || 'intro', content: 'Key definitions and concepts.' },
    { id: 'kb2', course_id: courseId || 'COURSE101', topic: topic || 'intro', content: 'Worked example with steps.' }
  ];
  return entries;
}


