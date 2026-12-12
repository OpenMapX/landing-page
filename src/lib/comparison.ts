import '@ui-sdk/web/tabs';

for (const tabs of document.querySelectorAll('ui-tabs')) {
  tabs.addEventListener('valuechange', ({ detail }) => {
    // Inert pictures keep unselected examples out of the browser's preload scanner.
    const template = tabs.querySelector<HTMLTemplateElement>(
      `ui-tabs-panel[value="${CSS.escape(detail.value ?? '')}"] template`,
    );
    if (template) template.replaceWith(template.content);
  });
}
