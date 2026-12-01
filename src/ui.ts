const palette = {
  title: '1;36', active: '36', success: '32', warning: '33', secondary: '90',
  identity: '1;30;46', badge: '30;47', key: '1;36',
  // Clack entoure les options inactives de dim et réactive dim après un SGR 22 isolé.
  option: '22;39',
};

export function style(role: keyof typeof palette, text: string) {
  const color = process.stdin.isTTY && process.stdout.isTTY && process.stdout.hasColors() &&
    process.env.TERM !== 'dumb' && process.env.NO_COLOR === undefined;
  return color ? `\x1b[${palette[role]}m${text}\x1b[0m` : text;
}

export function step(index: number, title: string) {
  const badge = style('identity', ` ${index}/6 `);
  console.log('\n' + badge + '  ' + style('title', title));
}

// Chemin affiché tel quel : JSON.stringify doublerait les antislashs Windows.
export function showPath(value: string) {
  return '"' + value + '"';
}
