const button = document.querySelector('button')!;
const cover = document.querySelector<HTMLElement>('.cover')!;
let edition = 1;
button.hidden = false;
button.onclick = () => {
  edition++;
  cover.dataset.print = String(edition % 3);
  button.querySelector('output')!.value = String(edition).padStart(2, '0');
};
