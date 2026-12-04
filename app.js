"use strict";
(() => {
    const { MAKS_ENERGIA, WERSJA, LICZBA_POKOI, stanPoczatkowy, czyStan, przejscie } = window.silnik;
    let stan = stanPoczatkowy();
    const output = document.getElementById("wyjscie");
    function nazwaPokoju(numer) {
        switch (numer) {
            case 1:
                return stan.drzwi ? "Zaplecze biblioteki" : "???";
            case 2:
                return stan.klucz ? "Biblioteka" : "???";
            case 3:
                return "Recepcja";
            case 4:
                return "Magazyn";
            case 5:
                return "Serwerownia";
            case 6:
                return "Wyjście";
            default:
                return "Nieznany pokój";
        }
    }
    function rozejrzyj() {
        if (stan.koniec) {
            output.textContent = "Koniec gry.";
            return;
        }
        switch (nazwaPokoju(stan.pokoj)) {
            case "Zaplecze biblioteki":
                output.textContent = stan.okno ? "Okno jest otwarte. Użyj akcja wyjdz." : "Okno jest zamknięte.";
                break;
            case "Biblioteka":
                output.textContent = stan.drzwi ? "Drzwi do zaplecza są otwarte." : "Drzwi do zaplecza są zamknięte.";
                break;
            case "Recepcja":
                output.textContent = stan.karta ? "Biurko jest puste." : "Karta leży na biurku.";
                break;
            case "Magazyn":
                output.textContent = !stan.bezpiecznik && !stan.zasilanie ? "Bezpiecznik leży na półce." : "Półka jest pusta.";
                break;
            case "Serwerownia":
                output.textContent = stan.zasilanie ? "Zasilanie działa." : "Nie ma zasilania.";
                break;
            case "Wyjście":
                if (!stan.karta && !stan.zasilanie) {
                    output.textContent = "Potrzebujesz karty i zasilania.";
                }
                else if (!stan.karta) {
                    output.textContent = "Potrzebujesz karty.";
                }
                else if (!stan.zasilanie) {
                    output.textContent = "Potrzebujesz zasilania.";
                }
                else {
                    output.textContent = "Drzwi są odblokowane. Użyj akcja wyjdz.";
                }
                break;
            case "???":
                output.textContent = "Nie wiesz, co to za pokój.";
                break;
            default:
                output.textContent = "Nieznany pokój.";
        }
    }
    function start() {
        stan = stanPoczatkowy();
        output.textContent = `UCIECZKA Z SERWEROWNI. Masz ${MAKS_ENERGIA} energii.`;
        let list = document.getElementById("mapa");
        list.innerHTML = "";
        for (let i = 1; i <= LICZBA_POKOI; i++) {
            let li = document.createElement("li");
            li.setAttribute("id", `pokoj${i.toString()}`);
            li.textContent = nazwaPokoju(i);
            list.appendChild(li);
        }
        mapa();
        const komunikat = output.textContent;
        rozejrzyj();
        output.textContent = komunikat + "\n" + output.textContent;
    }
    function status() {
        output.textContent = `Pokój: ${stan.pokoj} - ${nazwaPokoju(stan.pokoj)}`;
        output.textContent += `\nEnergia: ${stan.energia}`;
        output.textContent += `\nKarta: ${stan.karta ? "tak" : "nie"}`;
        output.textContent += `\nBezpiecznik: ${stan.bezpiecznik ? "tak" : "nie"}`;
        output.textContent += `\nZasilanie: ${stan.zasilanie ? "tak" : "nie"}`;
        if (stan.kluczOdkryty || stan.klucz) {
            output.textContent += `\nKlucz: ${stan.klucz ? "tak" : "do zebrania"}`;
        }
        if (stan.klucz || stan.drzwi) {
            if (stan.drzwi) {
                output.textContent += "\nDrzwi: otwarte";
            }
            else if (stan.pokoj === 2) {
                output.textContent += "\nDrzwi: zamknięte";
            }
            else {
                output.textContent += "\nDrzwi: nieznane";
            }
        }
        if (stan.drzwi || stan.okno || stan.pokoj === 1) {
            output.textContent += `\nOkno: ${stan.okno ? "otwarte" : "zamknięte"}`;
        }
        output.textContent += `\nKoniec: ${stan.koniec ? "tak" : "nie"}`;
        output.textContent += `\nWygrana: ${stan.wygrana ? "tak" : "nie"}`;
    }
    function mapa() {
        for (let numer = 1; numer <= LICZBA_POKOI; numer++) {
            let li = document.getElementById("pokoj" + numer);
            if (numer === stan.pokoj) {
                li.textContent = `${nazwaPokoju(numer)} <-- tutaj jesteś`;
            }
            else {
                li.textContent = `${nazwaPokoju(numer)}`;
            }
        }
    }
    function wykonajKomende(komenda) {
        let stanPrzed = stan;
        let wynik = przejscie(stanPrzed, komenda);
        stan = wynik.stan;
        output.textContent = wynik.komunikat;
        if (stan.pokoj !== stanPrzed.pokoj && !stan.koniec) {
            rozejrzyj();
        }
        if (stan.energia !== stanPrzed.energia || !stan.wygrana) {
            output.textContent += "\nEnergia: " + stan.energia;
        }
        if (stan.wygrana) {
            output.textContent += "\nWYGRANA! Uciekłeś z serwerowni. Możesz wrócić do domu. \nWpisz start by zacząć od nowa.";
        }
        else if (stan.energia === 0) {
            stan.koniec = true;
            output.textContent += "\nPRZEGRANA. Zasilanie awaryjne padło. \nWpisz start by zacząć od nowa.";
        }
        mapa();
    }
    function idz(kierunek) {
        return wykonajKomende(kierunek);
    }
    function akcja(co) {
        return wykonajKomende(co);
    }
    function eksportuj() {
        const postep = JSON.stringify({ wersja: WERSJA, stan: stan });
        output.textContent = `Eksportowane dane: \n${postep}`;
    }
    function importuj() {
        let tekst = prompt('Wklej dane importu');
        if (typeof tekst !== "string" || tekst.trim() === "") {
            output.textContent = "Brak tekstu do wczytania.";
            return false;
        }
        let kandydat;
        try {
            kandydat = JSON.parse(tekst);
        }
        catch (_a) {
            output.textContent = "Błędny JSON.";
            return false;
        }
        if (kandydat === null || typeof kandydat !== "object" || Array.isArray(kandydat)) {
            output.textContent = "Błędny zapis.";
            return false;
        }
        if (kandydat.wersja !== WERSJA) {
            output.textContent = "Nieobsługiwana wersja zapisu.";
            return false;
        }
        if (kandydat.stan === null || typeof kandydat.stan !== "object" || Array.isArray(kandydat.stan)) {
            output.textContent = "Brak stanu w zapisie.";
            return false;
        }
        let dane = kandydat.stan;
        let nowyStan = {
            wersja: dane.wersja,
            pokoj: dane.pokoj,
            energia: dane.energia,
            karta: dane.karta,
            bezpiecznik: dane.bezpiecznik,
            klucz: dane.klucz,
            kluczOdkryty: dane.kluczOdkryty,
            okno: dane.okno,
            drzwi: dane.drzwi,
            zasilanie: dane.zasilanie,
            koniec: dane.koniec,
            wygrana: dane.wygrana
        };
        if (!czyStan(nowyStan)) {
            output.textContent = "Błędne dane zapisu.";
            return false;
        }
        stan = nowyStan;
        output.textContent = "Wczytano zapis.";
        mapa();
        const komunikat = output.textContent;
        status();
        output.textContent = komunikat + "\n" + output.textContent;
        const poprzedniKomunikat = output.textContent;
        rozejrzyj();
        output.textContent = poprzedniKomunikat + "\n\n" + output.textContent;
        return true;
    }
    const input = document.getElementById("komenda");
    const button = document.getElementById("aktywacja");
    function obsluga(linia) {
        const [komenda, wartosc] = linia.trim().toLowerCase().split(/\s+/);
        switch (komenda) {
            case "idz":
                idz(wartosc);
                break;
            case "akcja":
                akcja(wartosc);
                break;
            case "status":
                status();
                break;
            case "start":
                start();
                break;
            case "rozejrzyj":
                rozejrzyj();
                break;
            case "eksportuj":
                eksportuj();
                break;
            case "importuj":
                importuj();
                break;
            default:
                output.textContent = "Nieznana komenda.";
        }
    }
    button.addEventListener("click", () => {
        const linia = input.value;
        obsluga(linia);
    });
    input.addEventListener("keydown", (e) => {
        if (e.key !== "Enter")
            return;
        const linia = input.value;
        obsluga(linia);
    });
    window.gra = { idz, akcja, status, mapa, start, rozejrzyj, eksportuj, importuj };
    window.gra.start();
})(); 