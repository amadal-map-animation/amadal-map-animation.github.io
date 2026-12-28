import { Component, type ReactNode } from 'react';
import { get } from './store';

/** Keeps a fault in one panel from taking the whole studio down. The panel comes back when something else is selected, or by the button. */
export class Guard extends Component<{ name: string; watch?: unknown; children: ReactNode }, { fault: string }> {
  state = { fault: '' };
  static getDerivedStateFromError(e: Error) { return { fault: e?.message || 'Unknown' }; }
  componentDidCatch(e: Error) { console.error(`${this.props.name}, ${get().project.name}`, e); }
  componentDidUpdate(p: { watch?: unknown }) { if (this.state.fault && p.watch !== this.props.watch) this.setState({ fault: '' }); }
  render() { return this.state.fault ? <div className="panel fault" role="alert"><b>This panel stopped</b><p>Your project is safe. Undo, select something else, or open the panel again.</p><button className="quiet" onClick={() => this.setState({ fault: '' })}>Open it again</button></div> : this.props.children; }
}
