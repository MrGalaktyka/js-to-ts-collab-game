"use strict";
(() => {
    const { MAKS_ENERGIA, WERSJA, LICZBA_POKOI, stanPoczatkowy, czyStan, przejscie } = window.silnik;
    let stan = stanPoczatkowy();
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
            console.log("Koniec gry.");
            return;
        }
        switch (nazwaPokoju(stan.pokoj)) {
            case "Zaplecze biblioteki":
                console.log(stan.okno ? "Okno jest otwarte." : "Okno jest zamknięte. Użyj akcja('otworz')");
                break;
            case "Biblioteka":
                console.log(stan.drzwi ? "Drzwi do zaplecza są otwarte." : "Drzwi do zaplecza są zamknięte. Użyj akcja('otworz')");
                break;
            case "Recepcja":
                console.log(stan.karta ? "Biurko jest puste." : "Karta leży na biurku.");
                break;
            case "Magazyn":
                console.log(!stan.bezpiecznik && !stan.zasilanie ? "Bezpiecznik leży na półce." : "Półka jest pusta.");
                break;
            case "Serwerownia":
                console.log(stan.zasilanie ? "Zasilanie działa." : "Nie ma zasilania.");
                break;
            case "Wyjście":
                if (!stan.karta && !stan.zasilanie) {
                    console.log("Potrzebujesz karty i zasilania.");
                }
                else if (!stan.karta) {
                    console.log("Potrzebujesz karty.");
                }
                else if (!stan.zasilanie) {
                    console.log("Potrzebujesz zasilania.");
                }
                else {
                    console.log("Możesz uciekać. Użyj akcja('wyjdz').");
                }
                break;
            case "???":
                console.log("Nie wiesz, co to za pokój.");
                break;
            default:
                console.log("Nieznany pokój.");
        }
    }
    function start() {
        stan = stanPoczatkowy();
        console.log(`UCIECZKA Z SERWEROWNI. Masz ${MAKS_ENERGIA} energii.`);
        let list = document.getElementById("mapa");
        list.innerHTML = "";
        for (let i = 1; i <= LICZBA_POKOI; i++) {
            let li = document.createElement("li");
            li.setAttribute("id", `pokoj${i.toString()}`);
            li.textContent = nazwaPokoju(i);
            list.appendChild(li);
        }
        mapa();
        rozejrzyj();
    }
    function status() {
        console.log(`Pokój: ${stan.pokoj} - ${nazwaPokoju(stan.pokoj)}`);
        console.log(`Energia: ${stan.energia}`);
        console.log(`Karta: ${stan.karta ? "tak" : "nie"}`);
        console.log(`Bezpiecznik: ${stan.bezpiecznik ? "tak" : "nie"}`);
        console.log(`Zasilanie: ${stan.zasilanie ? "tak" : "nie"}`);
        if (stan.kluczOdkryty || stan.klucz) {
            console.log(`Klucz: ${stan.klucz ? "tak" : "do zebrania"}`);
        }
        if (stan.klucz || stan.drzwi) {
            if (stan.drzwi) {
                console.log("Drzwi: otwarte");
            }
            else if (stan.pokoj === 2) {
                console.log("Drzwi: zamknięte");
            }
            else {
                console.log("Drzwi: nieznane");
            }
        }
        if (stan.drzwi || stan.okno || stan.pokoj === 1) {
            console.log(`Okno: ${stan.okno ? "otwarte" : "zamknięte"}`);
        }
        console.log(`Koniec: ${stan.koniec ? "tak" : "nie"}`);
        console.log(`Wygrana: ${stan.wygrana ? "tak" : "nie"}`);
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
        console.log(wynik.komunikat);
        if (stan.pokoj !== stanPrzed.pokoj && !stan.koniec) {
            rozejrzyj();
        }
        if (stan.energia !== stanPrzed.energia) {
            console.log("Energia: " + stan.energia);
        }
        if (stan.wygrana) {
            console.log("WYGRANA! Uciekłeś z serwerowni. Możesz wrócić do domu.");
        }
        else if (stan.energia === 0) {
            stan.koniec = true;
            console.log("PRZEGRANA. Zasilanie awaryjne padło. Wpisz start().");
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
        console.log(postep);
    }
    function importuj() {
        let tekst = prompt('Wklej dane importu');
        if (typeof tekst !== "string" || tekst.trim() === "") {
            console.log("Brak tekstu do wczytania.");
            return false;
        }
        let kandydat;
        try {
            kandydat = JSON.parse(tekst);
        }
        catch (_a) {
            console.log("Błędny JSON.");
            return false;
        }
        if (kandydat === null || typeof kandydat !== "object" || Array.isArray(kandydat)) {
            console.log("Błędny zapis.");
            return false;
        }
        if (kandydat.wersja !== WERSJA) {
            console.log("Nieobsługiwana wersja zapisu.");
            return false;
        }
        if (kandydat.stan === null || typeof kandydat.stan !== "object" || Array.isArray(kandydat.stan)) {
            console.log("Brak stanu w zapisie.");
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
            console.log("Błędne dane zapisu.");
            return false;
        }
        stan = nowyStan;
        console.log("Wczytano zapis.");
        status();
        rozejrzyj();
        return true;
    }
    const output = document.getElementById("wyjscie");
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
