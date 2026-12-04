export async function printCv(): Promise<void> {
  // Asegura que las fuentes web estén listas para que el PDF vectorial no cambie métricas.
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }
  window.print();
}
