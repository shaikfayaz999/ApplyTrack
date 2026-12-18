export const statuses = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const jobTypes = ['Internship', 'Full-time', 'Part-time', 'Contract'];
export const emptyApplication = { company: '', role: '', location: '', jobType: 'Internship', status: 'Saved', appliedOn: '', deadline: '', link: '', notes: '' };
export function today() {
  const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
export function formatDate(date) {
  if (!date) return '—';
  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
