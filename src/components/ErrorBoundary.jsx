import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('Green India page error:', error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <section className="grid min-h-[60vh] place-items-center bg-paper px-4 py-20">
      <div className="max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-forest/10">
        <p className="text-sm font-semibold uppercase tracking-wide text-leaf">Page could not load</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest">Let’s try this page again</h1>
        <p className="mt-3 text-sm text-ink/70">The navigation state is still safe. Use the button below to retry this page without manually refreshing the browser.</p>
        <button onClick={() => this.setState({ error: null })} className="mt-6 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-leaf">Retry page</button>
      </div>
    </section>;
  }
}
