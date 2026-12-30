- SUI builds with Vite 8 (Rolldown and Oxc). The published files keep their
  names, their types are identical, and the same app bundle is no larger. An app
  that itself moves to Vite 8 ships a few KB more, because its bundler removes
  less unused code.
