// Don't contact analytics when a local preview is opened directly.
if (location.protocol === 'https:') {
  const source = document.querySelector('#page-analytics').content.querySelector('script');
  const script = document.createElement('script');
  for (const { name, value } of source.attributes) script.setAttribute(name, value);
  document.head.append(script);
}
