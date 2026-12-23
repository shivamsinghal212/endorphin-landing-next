// Shown at once while /clubs and the pages under it load: the page's own
// background, so there is no blank tab. Static on purpose: no cookies here.
export default function ClubsLoading() {
  return (
    <div
      aria-busy="true"
      style={{ position: 'fixed', inset: 0, zIndex: -1, background: 'linear-gradient(#E8EAEE, #F6F6F9 640px)' }}
    />
  );
}
