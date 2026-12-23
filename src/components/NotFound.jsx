import PageLink from "./PageLink";

const NotFound = () => (
  <main
    id="main"
    className="grid min-h-[100svh] items-center"
  >
    <div className="page py-32">
      <h1 className="display max-w-[11em] text-title">
        This route doesn&apos;t go anywhere.
      </h1>
      <p className="mt-6 max-w-[34rem] text-lead text-mute">
        The page you asked for isn&apos;t here. It may have moved.
      </p>
      <PageLink to="/" className="button button-solid mt-8">
        Back to the start
      </PageLink>
    </div>
  </main>
);

export default NotFound;
