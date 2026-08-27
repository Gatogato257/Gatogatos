// =====================================================
// URL DES API JSON
// =====================================================

const COUNTRIES_JSON_URL =
    'https://raw.githubusercontent.com/mledoze/countries/master/countries.json';

const UNIVERSITIES_JSON_URL =
    'https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json';


// =====================================================
// ELEMENTS HTML
// =====================================================

const formulaire =
    document.getElementById("candidatureForm");

const nomInput =
    document.getElementById("nom");

const prenomInput =
    document.getElementById("prenom");

const paysSelect =
    document.getElementById("pays");

const universiteSelect =
    document.getElementById("universite");

const message =
    document.getElementById("message");

const listeCandidatures =
    document.getElementById("listeCandidatures");

const btnSubmit =
    document.getElementById("btnSubmit");


// =====================================================
// VARIABLES
// =====================================================

let tousLesPays = [];

let toutesLesUniversites = [];


// =====================================================
// CHARGER LES PAYS
// =====================================================

async function chargerPays() {

    try {

        paysSelect.innerHTML =
            `<option value="">
                Chargement des pays...
             </option>`;


        const response =
            await fetch(
                COUNTRIES_JSON_URL
            );


        if (!response.ok) {

            throw new Error(
                "Erreur lors du chargement des pays"
            );

        }


        tousLesPays =
            await response.json();


        console.log(
            "Pays récupérés :",
            tousLesPays
        );


        // Trier les pays

        tousLesPays.sort(
            (a, b) =>
                a.name.common.localeCompare(
                    b.name.common
                )
        );


        paysSelect.innerHTML =
            `<option value="">
                -- Choisir un pays --
             </option>`;


        // Ajouter les pays

        tousLesPays.forEach(pays => {

            const option =
                document.createElement("option");


            /*
             * On utilise le nom anglais
             * car l'API des universités utilise
             * généralement le nom anglais du pays.
             */

            option.value =
                pays.name.common;


            option.textContent =
                pays.name.common;


            paysSelect.appendChild(
                option
            );

        });


    } catch (error) {

        console.error(error);


        paysSelect.innerHTML =
            `<option value="">
                Erreur de chargement
             </option>`;


        afficherMessage(
            "Impossible de charger les pays.",
            "error"
        );

    }

}


// =====================================================
// CHARGER LES UNIVERSITES
// =====================================================

async function chargerUniversites() {

    try {

        universiteSelect.disabled = true;


        universiteSelect.innerHTML =
            `<option value="">
                Chargement des universités...
             </option>`;


        const response =
            await fetch(
                UNIVERSITIES_JSON_URL
            );


        if (!response.ok) {

            throw new Error(
                "Erreur lors du chargement des universités"
            );

        }


        toutesLesUniversites =
            await response.json();


        console.log(
            "Universités récupérées :",
            toutesLesUniversites
        );


    } catch (error) {

        console.error(error);


        afficherMessage(
            "Impossible de charger les universités.",
            "error"
        );

    }

}


// =====================================================
// CHANGEMENT DU PAYS
// =====================================================

paysSelect.addEventListener(
    "change",
    function () {

        const paysChoisi =
            this.value;


        universiteSelect.innerHTML =
            `<option value="">
                -- Choisir une université --
             </option>`;


        universiteSelect.disabled =
            true;


        if (paysChoisi === "") {

            return;

        }


        /*
         * Chercher les universités
         * correspondant au pays choisi.
         */

        const universitesFiltrees =
            toutesLesUniversites.filter(
                universite => {

                    return (
                        universite.country
                            .toLowerCase()
                        ===
                        paysChoisi
                            .toLowerCase()
                    );

                }
            );


        console.log(
            "Universités du pays :",
            universitesFiltrees
        );


        if (
            universitesFiltrees.length === 0
        ) {

            universiteSelect.innerHTML =
                `<option value="">
                    Aucune université trouvée
                 </option>`;

            return;

        }


        /*
         * Trier les universités
         */

        universitesFiltrees.sort(
            (a, b) =>
                a.name.localeCompare(
                    b.name
                )
        );


        /*
         * Ajouter les universités
         */

        universitesFiltrees.forEach(
            universite => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    universite.name;


                option.textContent =
                    universite.name;


                universiteSelect.appendChild(
                    option
                );

            }
        );


        universiteSelect.disabled =
            false;

    }
);


// =====================================================
// LOCAL STORAGE
// =====================================================

function obtenirCandidatures() {

    const donnees =
        localStorage.getItem(
            "candidatures"
        );


    if (!donnees) {

        return [];

    }


    return JSON.parse(
        donnees
    );

}


// =====================================================
// ENREGISTRER LOCAL STORAGE
// =====================================================

function enregistrerLocalement(
    candidature
) {

    const candidatures =
        obtenirCandidatures();


    candidatures.push(
        candidature
    );


    localStorage.setItem(
        "candidatures",
        JSON.stringify(
            candidatures
        )
    );

}


// =====================================================
// SUBMIT
// =====================================================

formulaire.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const nom =
            nomInput.value.trim();


        const prenom =
            prenomInput.value.trim();


        const pays =
            paysSelect.value;


        const universite =
            universiteSelect.value;


        // Vérification

        if (
            nom === "" ||
            prenom === "" ||
            pays === "" ||
            universite === ""
        ) {

            afficherMessage(
                "Veuillez remplir tous les champs.",
                "error"
            );

            return;

        }


        /*
         * Créer la candidature
         */

        const candidature = {

            id: Date.now(),

            nom: nom,

            prenom: prenom,

            pays: pays,

            universite: universite,

            date:
                new Date().toLocaleString(
                    "fr-FR"
                )

        };


        /*
         * Enregistrer dans localStorage
         */

        enregistrerLocalement(
            candidature
        );


        /*
         * Message
         */

        afficherMessage(
            "Candidature enregistrée avec succès !",
            "success"
        );


        /*
         * Afficher les candidatures
         */

        afficherCandidatures();


        /*
         * Réinitialiser
         */

        formulaire.reset();


        universiteSelect.innerHTML =
            `<option value="">
                Choisissez d'abord un pays
             </option>`;


        universiteSelect.disabled =
            true;

    }
);


// =====================================================
// AFFICHER CANDIDATURES
// =====================================================

function afficherCandidatures() {

    const candidatures =
        obtenirCandidatures();


    listeCandidatures.innerHTML =
        "";


    if (
        candidatures.length === 0
    ) {

        listeCandidatures.innerHTML =
            `<p class="vide">
                Aucune candidature enregistrée.
             </p>`;

        return;

    }


    candidatures.forEach(
        candidature => {

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "candidature";


            div.innerHTML = `

                <p>
                    <strong>Nom :</strong>
                    ${echapper(
                        candidature.nom
                    )}
                </p>

                <p>
                    <strong>Prénom :</strong>
                    ${echapper(
                        candidature.prenom
                    )}
                </p>

                <p>
                    <strong>Pays :</strong>
                    ${echapper(
                        candidature.pays
                    )}
                </p>

                <p>
                    <strong>Université :</strong>
                    ${echapper(
                        candidature.universite
                    )}
                </p>

                <p>
                    <strong>Date :</strong>
                    ${echapper(
                        candidature.date
                    )}
                </p>

                <button
                    class="btn-delete"
                    onclick="
                        supprimerCandidature(
                            ${candidature.id}
                        )
                    "
                >
                    Supprimer
                </button>

            `;


            listeCandidatures.appendChild(
                div
            );

        }
    );

}


// =====================================================
// SUPPRIMER
// =====================================================

function supprimerCandidature(id) {

    const confirmer =
        confirm(
            "Voulez-vous supprimer cette candidature ?"
        );


    if (!confirmer) {

        return;

    }


    let candidatures =
        obtenirCandidatures();


    candidatures =
        candidatures.filter(
            candidature =>
                candidature.id !== id
        );


    localStorage.setItem(
        "candidatures",
        JSON.stringify(
            candidatures
        )
    );


    afficherCandidatures();

}


// =====================================================
// MESSAGE
// =====================================================

function afficherMessage(
    texte,
    type
) {

    message.textContent =
        texte;


    message.className =
        type;


    message.style.display =
        "block";


    setTimeout(
        () => {

            message.style.display =
                "none";

        },
        4000
    );

}


// =====================================================
// PROTECTION HTML
// =====================================================

function echapper(texte) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        texte;


    return div.innerHTML;

}


// =====================================================
// DEMARRAGE
// =====================================================

async function initialiser() {

    /*
     * Charger les deux JSON
     */

    await Promise.all([

        chargerPays(),

        chargerUniversites()

    ]);


    /*
     * Afficher les candidatures
     * déjà enregistrées
     */

    afficherCandidatures();

}


initialiser();
