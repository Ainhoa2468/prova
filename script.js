// Per il desktop troviamo gli elementi e leggiamo la larghezza
const navigationButton = document.querySelector('.navigation-toggle');
const navigationLabel = document.querySelector('.navigation-label');
const navigationPanel = document.querySelector('.navigation-panel');
const desktopMedia = window.matchMedia('(min-width: 1000px)');
const supportsNavigation = 'popover' in HTMLElement.prototype &&
  CSS.supports('top', 'anchor(bottom)') &&
  CSS.supports('width', 'anchor-size(width)');

// Scegliamo la modalità di navigazione al caricamento (il popover funziona già in HTML)
function updateNavigationLabel() {
  const text = navigationPanel.matches(':popover-open') ? 'Chiudi menu' : 'Apri menu';
  navigationButton.setAttribute('aria-label', text);
  navigationLabel.textContent = text;
}
function updateNavigationLayout() {
  if (desktopMedia.matches) { // Siamo su desktop, disattiva il popover!
    navigationButton.removeAttribute('popovertarget');
    navigationPanel.removeAttribute('popover');
    navigationButton.hidden = true;
  } else { // Non siamo su desktop, riattiva il popover!
    navigationPanel.setAttribute('popover', 'auto');
    navigationButton.setAttribute('popovertarget', navigationPanel.id);
    navigationButton.hidden = false;
  }
  updateNavigationLabel();
}
if (supportsNavigation) {
  navigationPanel.addEventListener('toggle', updateNavigationLabel);
  updateNavigationLayout();
} else {
  // Qui si può eventualmente inserire un ripiego per i browser privi delle funzionalità richieste.
  navigationButton.removeAttribute('popovertarget');
  navigationPanel.removeAttribute('popover');
  navigationButton.hidden = true;
}

// Chiudiamo il popover se clicchiamo un link del menu e lasciamo al link HTML la navigazione al capitolo
navigationPanel.addEventListener('click', function (event) {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  if (supportsNavigation && navigationPanel.matches(':popover-open')) navigationPanel.hidePopover();
});




// Bonus accessibilità: se cambia il breakpoint, manteniamo il focus dove serve
desktopMedia.addEventListener('change', function () {
  if (!supportsNavigation) return;
  const focused = document.activeElement;
  const focusInNavigation = navigationPanel.contains(focused);
  const focusOnButton = focused === navigationButton;
  updateNavigationLayout();

  if (desktopMedia.matches && focusInNavigation) {
    focused.focus();
  } else if (desktopMedia.matches && focusOnButton) {
    const primoLink = navigationPanel.querySelector('a');
    if (primoLink) {
      primoLink.focus();
    }
  } else if (!desktopMedia.matches && focusInNavigation) {
    navigationButton.focus();
  }
});



// --- Componente breakdownTabs ---

const breakdownTabs = document.querySelector('.breakdownTabs');
const voci = document.querySelectorAll('.breakdownTabs-item');
const pulsanti = document.querySelectorAll('.breakdownTabs-button');
const tabsDesktop = window.matchMedia('(min-width: 1000px)');

breakdownTabs.classList.add('breakdownTabs-ready');

// una voce è "aperta" se ha is-selected e il componente non è chiuso
function aggiornaAria() {
    const chiuso = breakdownTabs.classList.contains('is-collapsed');
    for (let i = 0; i < voci.length; i++) {
        const aperta = voci[i].classList.contains('is-selected') && !chiuso;
        pulsanti[i].setAttribute('aria-expanded', aperta);
    }
}

function selezionaVoce(posizione) {
    const giaScelta = voci[posizione].classList.contains('is-selected');
    // sotto i 1000px si può chiudere; da 1000px una voce resta sempre aperta
    const puoiChiudere = !tabsDesktop.matches;

    if (giaScelta && puoiChiudere) {
        // secondo clic sulla stessa voce: apro/chiudo il testo
        breakdownTabs.classList.toggle('is-collapsed');
    } else {
        breakdownTabs.classList.remove('is-collapsed');
    }

    // is-selected resta sempre sull'ultima voce cliccata: l'immagine non sparisce
    for (let i = 0; i < voci.length; i++) {
        if (i === posizione) {
            voci[i].classList.add('is-selected');
        } else {
            voci[i].classList.remove('is-selected');
        }
    }

    aggiornaAria();
}

for (let i = 0; i < pulsanti.length; i++) {
    pulsanti[i].addEventListener('click', function () {
        selezionaVoce(i);
    });
}

// passando a desktop si riapre tutto: is-collapsed non serve più
tabsDesktop.addEventListener('change', function () {
    if (tabsDesktop.matches) {
        breakdownTabs.classList.remove('is-collapsed');
        aggiornaAria();
    }
});

aggiornaAria();