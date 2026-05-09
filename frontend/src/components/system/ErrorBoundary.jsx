import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="glass-panel max-w-xl rounded-[32px] p-8 text-slate-200">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-300">Workspace Error</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">The monitoring shell hit an unexpected error.</h1>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              {this.state.error?.message || 'Unknown UI error'}
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
