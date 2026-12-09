/**
         * ============================================================================
         * SINTETIZADOR DE ÁUDIO CHIPTUNE 8-BIT (WEB AUDIO API)
         * Gera efeitos sonoros retrô e melodia natalina sem arquivos externos.
         * ============================================================================
         */
class ChiptuneAudio {
    constructor() {
        this.ctx = null;
        this.sfxEnabled = true;
        this.musicEnabled = true;
        this.musicTimer = null;
        this.noteIndex = 0;
        this.glideNode = null;
        this.glideGain = null;
        this.bellTimer = null;
        this.currentSongIndex = 0;
        this.tempoScale = 1.35; // 1.0 = velocidade normal | 1.35 = 35% mais lenta | 1.5 = bem calminha

        // Melodia simplificada de "Jingle Bells" em Hz e duração
        this.songs = [
            // Música 1: Jingle Bells
            [
                // Parte 1: "Jingle bells, jingle bells, jingle all the way..."
                { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.4 }, // Mi Mi Mi
                { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.4 }, // Mi Mi Mi
                { f: 329.63, d: 0.2 }, { f: 392.00, d: 0.2 }, { f: 261.63, d: 0.3 }, { f: 293.66, d: 0.1 }, // Mi Sol Dó Ré
                { f: 329.63, d: 0.6 }, { f: 0, d: 0.2 }, // Mi + pausa

                // Parte 2: "Oh what fun it is to ride in a one-horse open sleigh..."
                { f: 349.23, d: 0.2 }, { f: 349.23, d: 0.2 }, { f: 349.23, d: 0.3 }, { f: 349.23, d: 0.1 }, // Fá Fá Fá Fá
                { f: 349.23, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.1 }, { f: 329.63, d: 0.1 }, // Fá Mi Mi Mi Mi
                { f: 329.63, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 329.63, d: 0.2 }, // Mi Ré Ré Mi
                { f: 293.66, d: 0.4 }, { f: 392.00, d: 0.4 }, { f: 0, d: 0.1 }, // Ré Sol

                // Parte 3: Repetição do tema
                { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.4 }, // Mi Mi Mi
                { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.4 }, // Mi Mi Mi
                { f: 329.63, d: 0.2 }, { f: 392.00, d: 0.2 }, { f: 261.63, d: 0.3 }, { f: 293.66, d: 0.1 }, // Mi Sol Dó Ré
                { f: 329.63, d: 0.6 }, { f: 0, d: 0.2 }, // Mi + pausa

                // Parte 4: Fechamento resolutivo ("...in a one-horse open sleigh!")
                { f: 349.23, d: 0.2 }, { f: 349.23, d: 0.2 }, { f: 349.23, d: 0.3 }, { f: 349.23, d: 0.1 }, // Fá Fá Fá Fá
                { f: 349.23, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.1 }, { f: 329.63, d: 0.1 }, // Fá Mi Mi Mi Mi
                { f: 392.00, d: 0.2 }, { f: 392.00, d: 0.2 }, { f: 349.23, d: 0.2 }, { f: 293.66, d: 0.2 }, // Sol Sol Fá Ré
                { f: 261.63, d: 0.65 }, { f: 0, d: 0.3 } // Dó + pausa final
            ],
            // Música 2: We Wish You a Merry Christmas
            [
                { f: 261.63, d: 0.25 }, // Dó
                { f: 349.23, d: 0.25 }, { f: 349.23, d: 0.125 }, { f: 392.00, d: 0.125 }, { f: 349.23, d: 0.125 }, { f: 329.63, d: 0.125 }, // Fá Fá Sol Fá Mi
                { f: 293.66, d: 0.25 }, { f: 293.66, d: 0.25 }, { f: 293.66, d: 0.25 }, // Ré Ré Ré
                { f: 392.00, d: 0.25 }, { f: 392.00, d: 0.125 }, { f: 440.00, d: 0.125 }, { f: 392.00, d: 0.125 }, { f: 349.23, d: 0.125 }, // Sol Sol Lá Sol Fá
                { f: 329.63, d: 0.25 }, { f: 261.63, d: 0.25 }, { f: 261.63, d: 0.25 }, // Mi Dó Dó
                { f: 440.00, d: 0.25 }, { f: 440.00, d: 0.125 }, { f: 466.16, d: 0.125 }, { f: 440.00, d: 0.125 }, { f: 392.00, d: 0.125 }, // Lá Lá Sib Lá Sol
                { f: 349.23, d: 0.25 }, { f: 293.66, d: 0.25 }, { f: 261.63, d: 0.125 }, { f: 261.63, d: 0.125 }, // Fá Ré Dó Dó
                { f: 293.66, d: 0.25 }, { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.25 }, // Ré Sol Mi
                { f: 349.23, d: 0.5 }, { f: 0, d: 0.25 } // Fá + pausa
            ],
            // Música 3: Deck the Halls (Fa-la-la-la-la)
            [
                // Parte 1: "Deck the halls with boughs of holly..."
                { f: 392.00, d: 0.3 }, { f: 349.23, d: 0.1 }, { f: 329.63, d: 0.2 }, { f: 293.66, d: 0.2 }, // Sol Fá Mi Ré
                { f: 261.63, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 261.63, d: 0.2 }, // Dó Ré Mi Dó
                { f: 293.66, d: 0.1 }, { f: 329.63, d: 0.1 }, { f: 349.23, d: 0.1 }, { f: 293.66, d: 0.1 }, // Ré Mi Fá Ré
                { f: 329.63, d: 0.3 }, { f: 293.66, d: 0.1 }, { f: 261.63, d: 0.2 }, { f: 246.94, d: 0.2 }, // Mi Ré Dó Si
                { f: 261.63, d: 0.4 }, { f: 0, d: 0.15 }, // Dó

                // Parte 2: "'Tis the season to be jolly..."
                { f: 392.00, d: 0.3 }, { f: 349.23, d: 0.1 }, { f: 329.63, d: 0.2 }, { f: 293.66, d: 0.2 }, // Sol Fá Mi Ré
                { f: 261.63, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 261.63, d: 0.2 }, // Dó Ré Mi Dó
                { f: 293.66, d: 0.1 }, { f: 329.63, d: 0.1 }, { f: 349.23, d: 0.1 }, { f: 293.66, d: 0.1 }, // Ré Mi Fá Ré
                { f: 329.63, d: 0.3 }, { f: 293.66, d: 0.1 }, { f: 261.63, d: 0.2 }, { f: 246.94, d: 0.2 }, // Mi Ré Dó Si
                { f: 261.63, d: 0.4 }, { f: 0, d: 0.15 }, // Dó

                // Parte 3 (Ponte): "Don we now our gay apparel..."
                { f: 293.66, d: 0.3 }, { f: 329.63, d: 0.1 }, { f: 349.23, d: 0.2 }, { f: 293.66, d: 0.2 }, // Ré Mi Fá Ré
                { f: 329.63, d: 0.3 }, { f: 349.23, d: 0.1 }, { f: 392.00, d: 0.2 }, { f: 293.66, d: 0.2 }, // Mi Fá Sol Ré
                { f: 329.63, d: 0.1 }, { f: 349.23, d: 0.1 }, { f: 392.00, d: 0.2 }, { f: 440.00, d: 0.1 }, { f: 493.88, d: 0.1 }, { f: 523.25, d: 0.2 }, // Mi Fá Sol Lá Si Dó5
                { f: 493.88, d: 0.3 }, { f: 440.00, d: 0.1 }, { f: 392.00, d: 0.4 }, { f: 0, d: 0.15 }, // Si Lá Sol

                // Parte 4 (Encerramento): "Troll the ancient Yuletide carol..."
                { f: 392.00, d: 0.3 }, { f: 349.23, d: 0.1 }, { f: 329.63, d: 0.2 }, { f: 293.66, d: 0.2 }, // Sol Fá Mi Ré
                { f: 261.63, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 261.63, d: 0.2 }, // Dó Ré Mi Dó
                { f: 440.00, d: 0.1 }, { f: 440.00, d: 0.1 }, { f: 440.00, d: 0.1 }, { f: 440.00, d: 0.1 }, // Lá Lá Lá Lá
                { f: 392.00, d: 0.3 }, { f: 349.23, d: 0.1 }, { f: 329.63, d: 0.2 }, { f: 293.66, d: 0.2 }, // Sol Fá Mi Ré
                { f: 261.63, d: 0.65 }, { f: 0, d: 0.3 } // Dó + pausa final
            ],

            // Música 4: Joy to the World (Noite de Alegria / Mundo Feliz)
            [
                // Parte 1: "Joy to the world, the Lord is come..."
                { f: 523.25, d: 0.35 }, { f: 493.88, d: 0.25 }, { f: 440.00, d: 0.15 }, { f: 392.00, d: 0.45 }, // Dó5 Si Lá Sol
                { f: 349.23, d: 0.15 }, { f: 329.63, d: 0.35 }, { f: 293.66, d: 0.35 }, { f: 261.63, d: 0.5 },  // Fá Mi Ré Dó
                { f: 0, d: 0.15 },
                { f: 392.00, d: 0.2 }, { f: 440.00, d: 0.45 }, { f: 440.00, d: 0.2 }, { f: 493.88, d: 0.45 }, // Sol Lá Lá Si
                { f: 493.88, d: 0.2 }, { f: 523.25, d: 0.55 }, { f: 0, d: 0.15 },                              // Si Dó5

                // Parte 2: "Let every heart prepare Him room..."
                { f: 523.25, d: 0.2 }, { f: 523.25, d: 0.2 }, { f: 493.88, d: 0.2 }, { f: 440.00, d: 0.2 },  // Dó5 Dó5 Si Lá
                { f: 392.00, d: 0.2 }, { f: 392.00, d: 0.25 }, { f: 349.23, d: 0.15 }, { f: 329.63, d: 0.2 },  // Sol Sol Fá Mi
                { f: 523.25, d: 0.2 }, { f: 523.25, d: 0.2 }, { f: 493.88, d: 0.2 }, { f: 440.00, d: 0.2 },  // Dó5 Dó5 Si Lá
                { f: 392.00, d: 0.2 }, { f: 392.00, d: 0.25 }, { f: 349.23, d: 0.15 }, { f: 329.63, d: 0.2 },  // Sol Sol Fá Mi

                // Parte 3: "And heaven and nature sing..." (Fechamento)
                { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.2 }, { f: 329.63, d: 0.15 }, { f: 349.23, d: 0.15 }, // Mi Mi Mi Mi Fá
                { f: 392.00, d: 0.45 }, { f: 349.23, d: 0.15 }, { f: 329.63, d: 0.15 },                                                // Sol Fá Mi
                { f: 293.66, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 293.66, d: 0.15 }, { f: 329.63, d: 0.15 }, // Ré Ré Ré Ré Mi
                { f: 349.23, d: 0.45 }, { f: 329.63, d: 0.15 }, { f: 293.66, d: 0.15 },                                                // Fá Mi Ré
                { f: 261.63, d: 0.2 }, { f: 523.25, d: 0.4 }, { f: 440.00, d: 0.2 },                                                 // Dó Dó5 Lá
                { f: 392.00, d: 0.3 }, { f: 349.23, d: 0.15 }, { f: 329.63, d: 0.2 }, { f: 349.23, d: 0.2 },                          // Sol Fá Mi Fá
                { f: 329.63, d: 0.35 }, { f: 293.66, d: 0.35 }, { f: 261.63, d: 0.65 }, { f: 0, d: 0.3 }                                // Mi Ré Dó + pausa
            ],

            // Música 5: Silent Night (Noite Feliz - em ritmo fluido)
            [
                { f: 392.00, d: 0.35 }, { f: 440.00, d: 0.15 }, { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.55 }, // Sol Lá Sol Mi
                { f: 392.00, d: 0.35 }, { f: 440.00, d: 0.15 }, { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.55 }, // Sol Lá Sol Mi
                { f: 587.33, d: 0.45 }, { f: 587.33, d: 0.25 }, { f: 493.88, d: 0.55 }, // Ré5 Ré5 Si
                { f: 523.25, d: 0.45 }, { f: 523.25, d: 0.25 }, { f: 392.00, d: 0.55 }, // Dó5 Dó5 Sol
                { f: 440.00, d: 0.45 }, { f: 440.00, d: 0.25 }, { f: 523.25, d: 0.35 }, { f: 493.88, d: 0.15 }, { f: 440.00, d: 0.25 }, // Lá Lá Dó5 Si Lá
                { f: 392.00, d: 0.35 }, { f: 440.00, d: 0.15 }, { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.55 }, // Sol Lá Sol Mi
                { f: 587.33, d: 0.45 }, { f: 587.33, d: 0.25 }, { f: 659.25, d: 0.35 }, { f: 587.33, d: 0.15 }, { f: 493.88, d: 0.25 }, // Ré5 Ré5 Mi5 Ré5 Si
                { f: 523.25, d: 0.5 }, { f: 659.25, d: 0.5 }, // Dó5 Mi5
                { f: 523.25, d: 0.25 }, { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.25 }, { f: 392.00, d: 0.35 }, { f: 349.23, d: 0.15 }, { f: 293.66, d: 0.25 }, // Dó5 Sol Mi Sol Fá Ré
                { f: 261.63, d: 0.65 }, { f: 0, d: 0.3 } // Dó + pausa
            ],
            // Música 6: Rudolph the Red-Nosed Reindeer (A Rena do Nariz Vermelho)
            [
                // "Rudolph the red-nosed reindeer..."
                { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.3 }, { f: 392.00, d: 0.15 }, { f: 329.63, d: 0.3 }, // Sol Lá Sol Mi
                { f: 523.25, d: 0.3 }, { f: 440.00, d: 0.3 }, { f: 392.00, d: 0.55 }, { f: 0, d: 0.1 },      // Dó5 Lá Sol

                // "Had a very shiny nose..."
                { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.15 }, { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.15 }, // Sol Lá Sol Lá
                { f: 392.00, d: 0.3 }, { f: 523.25, d: 0.3 }, { f: 493.88, d: 0.55 }, { f: 0, d: 0.15 },      // Sol Dó5 Si

                // "And if you ever saw it..."
                { f: 349.23, d: 0.15 }, { f: 392.00, d: 0.3 }, { f: 349.23, d: 0.15 }, { f: 293.66, d: 0.3 }, // Fá Sol Fá Ré
                { f: 493.88, d: 0.3 }, { f: 440.00, d: 0.3 }, { f: 392.00, d: 0.55 }, { f: 0, d: 0.1 },      // Si Lá Sol

                // "You would even say it glows!"
                { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.15 }, { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.15 }, // Sol Lá Sol Lá
                { f: 392.00, d: 0.3 }, { f: 440.00, d: 0.3 }, { f: 329.63, d: 0.55 }, { f: 0, d: 0.25 }       // Sol Lá Mi + pausa
            ],

            // Música 7: Let It Snow! (Deixe Nevar)
            [
                // "Oh, the weather outside is frightful..."
                { f: 261.63, d: 0.15 }, { f: 261.63, d: 0.15 }, { f: 523.25, d: 0.3 }, { f: 523.25, d: 0.15 }, // Dó Dó Dó5 Dó5
                { f: 493.88, d: 0.25 }, { f: 440.00, d: 0.25 }, { f: 392.00, d: 0.25 }, { f: 349.23, d: 0.25 }, // Si Lá Sol Fá
                { f: 329.63, d: 0.45 }, { f: 0, d: 0.15 },                                                    // Mi

                // "But the fire is so delightful..."
                { f: 261.63, d: 0.15 }, { f: 261.63, d: 0.15 }, { f: 440.00, d: 0.3 }, { f: 392.00, d: 0.25 }, // Dó Dó Lá Sol
                { f: 349.23, d: 0.3 }, { f: 329.63, d: 0.25 }, { f: 293.66, d: 0.45 }, { f: 0, d: 0.15 },     // Fá Mi Ré

                // "And since we've no place to go..."
                { f: 246.94, d: 0.15 }, { f: 392.00, d: 0.3 }, { f: 392.00, d: 0.15 }, { f: 349.23, d: 0.25 }, // Si Sol Sol Fá
                { f: 329.63, d: 0.25 }, { f: 293.66, d: 0.25 }, { f: 261.63, d: 0.45 }, { f: 0, d: 0.15 },      // Mi Ré Dó

                // "Let it snow, let it snow, let it snow!"
                { f: 392.00, d: 0.15 }, { f: 329.63, d: 0.15 }, { f: 293.66, d: 0.3 }, // Sol Mi Ré
                { f: 392.00, d: 0.15 }, { f: 329.63, d: 0.15 }, { f: 293.66, d: 0.3 }, // Sol Mi Ré
                { f: 392.00, d: 0.15 }, { f: 329.63, d: 0.15 }, { f: 261.63, d: 0.6 }, { f: 0, d: 0.3 } // Sol Mi Dó + pausa
            ],

            // Música 8: Frosty the Snowman (Boneco de Neve)
            [
                // "Frosty the Snowman, was a jolly happy soul..."
                { f: 392.00, d: 0.4 }, { f: 329.63, d: 0.25 }, { f: 349.23, d: 0.15 }, { f: 392.00, d: 0.2 }, { f: 523.25, d: 0.4 }, // Sol Mi Fá Sol Dó5
                { f: 493.88, d: 0.15 }, { f: 523.25, d: 0.15 }, { f: 587.33, d: 0.2 }, { f: 523.25, d: 0.2 }, { f: 493.88, d: 0.2 }, { f: 440.00, d: 0.2 }, { f: 392.00, d: 0.45 }, // Si Dó5 Ré5 Dó5 Si Lá Sol
                { f: 0, d: 0.1 },

                // "With a corncob pipe and a button nose..."
                { f: 493.88, d: 0.15 }, { f: 523.25, d: 0.15 }, { f: 587.33, d: 0.2 }, { f: 523.25, d: 0.2 }, { f: 493.88, d: 0.2 }, { f: 440.00, d: 0.2 }, // Si Dó5 Ré5 Dó5 Si Lá
                { f: 440.00, d: 0.2 }, { f: 523.25, d: 0.2 }, { f: 329.63, d: 0.4 }, { f: 0, d: 0.1 }, // Lá Dó5 Mi

                // "And two eyes made out of coal!"
                { f: 392.00, d: 0.2 }, { f: 440.00, d: 0.2 }, { f: 392.00, d: 0.2 }, { f: 349.23, d: 0.2 }, // Sol Lá Sol Fá
                { f: 329.63, d: 0.2 }, { f: 293.66, d: 0.2 }, { f: 261.63, d: 0.6 }, { f: 0, d: 0.3 }   // Mi Ré Dó + pausa
            ],
            // Música 9: It's Beginning to Look a Lot Like Christmas
            [
                // Parte 1: Verso inicial
                { f: 261.63, d: 0.15 }, { f: 329.63, d: 0.25 }, { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.25 }, // Dó Mi Sol Lá
                { f: 392.00, d: 0.15 }, { f: 329.63, d: 0.25 }, { f: 261.63, d: 0.15 }, { f: 293.66, d: 0.25 }, // Sol Mi Dó Ré
                { f: 329.63, d: 0.35 }, { f: 349.23, d: 0.15 }, { f: 392.00, d: 0.45 }, { f: 0, d: 0.1 },       // Mi Fá Sol

                // Parte 2: Continuação do tema
                { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.25 }, { f: 493.88, d: 0.15 }, { f: 523.25, d: 0.25 }, // Sol Lá Si Dó5
                { f: 493.88, d: 0.15 }, { f: 440.00, d: 0.25 }, { f: 392.00, d: 0.15 }, { f: 329.63, d: 0.25 }, // Si Lá Sol Mi
                { f: 293.66, d: 0.55 }, { f: 0, d: 0.15 },                                                    // Ré

                // Parte 3: Segunda frase
                { f: 293.66, d: 0.15 }, { f: 349.23, d: 0.25 }, { f: 440.00, d: 0.15 }, { f: 493.88, d: 0.25 }, // Ré Fá Lá Si
                { f: 440.00, d: 0.15 }, { f: 349.23, d: 0.25 }, { f: 293.66, d: 0.15 }, { f: 329.63, d: 0.25 }, // Lá Fá Ré Mi
                { f: 349.23, d: 0.35 }, { f: 392.00, d: 0.15 }, { f: 440.00, d: 0.45 }, { f: 0, d: 0.1 },       // Fá Sol Lá

                // Parte 4: Fechamento
                { f: 440.00, d: 0.15 }, { f: 493.88, d: 0.25 }, { f: 523.25, d: 0.25 }, { f: 440.00, d: 0.15 }, // Lá Si Dó5 Lá
                { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.15 }, { f: 293.66, d: 0.35 }, { f: 329.63, d: 0.15 }, // Sol Mi Ré Mi
                { f: 261.63, d: 0.65 }, { f: 0, d: 0.3 }                                                      // Dó + pausa final
            ],
            // Música 10: O Expresso Polar (Tema Principal / Believe)
            [
                // Parte 1: Introdução mágica e subida do tema
                { f: 261.63, d: 0.25 }, { f: 329.63, d: 0.25 }, { f: 392.00, d: 0.45 }, { f: 440.00, d: 0.25 }, // Dó Mi Sol Lá
                { f: 392.00, d: 0.55 }, { f: 0, d: 0.1 },                                                     // Sol
                { f: 349.23, d: 0.25 }, { f: 329.63, d: 0.25 }, { f: 293.66, d: 0.45 }, { f: 329.63, d: 0.25 }, // Fá Mi Ré Mi
                { f: 261.63, d: 0.6 }, { f: 0, d: 0.15 },                                                    // Dó

                // Parte 2: Refrão principal ("Believe in what your heart is saying...")
                { f: 392.00, d: 0.2 }, { f: 440.00, d: 0.2 }, { f: 493.88, d: 0.2 }, { f: 523.25, d: 0.45 }, // Sol Lá Si Dó5
                { f: 493.88, d: 0.25 }, { f: 440.00, d: 0.25 }, { f: 392.00, d: 0.5 }, { f: 0, d: 0.1 },       // Si Lá Sol
                { f: 349.23, d: 0.25 }, { f: 392.00, d: 0.25 }, { f: 440.00, d: 0.45 }, { f: 392.00, d: 0.25 }, // Fá Sol Lá Sol
                { f: 329.63, d: 0.55 }, { f: 0, d: 0.15 },                                                    // Mi

                // Parte 3: Clímax do tema ("You have everything you need if you just believe...")
                { f: 329.63, d: 0.2 }, { f: 349.23, d: 0.2 }, { f: 392.00, d: 0.3 }, { f: 523.25, d: 0.5 },  // Mi Fá Sol Dó5
                { f: 587.33, d: 0.25 }, { f: 523.25, d: 0.25 }, { f: 493.88, d: 0.45 }, { f: 440.00, d: 0.25 }, // Ré5 Dó5 Si Lá
                { f: 392.00, d: 0.35 }, { f: 349.23, d: 0.2 }, { f: 329.63, d: 0.25 }, { f: 293.66, d: 0.35 }, // Sol Fá Mi Ré
                { f: 261.63, d: 0.7 }, { f: 0, d: 0.3 }                                                      // Dó + pausa final
            ]
        ];
    }

    // Inicia som suave de vento + sininhos distantes ao planar
    startGlideSound() {
        if (!this.sfxEnabled || !this.ctx || this.glideNode) return;

        try {
            // 1. Cria um buffer curto de ruído branco para o vento
            const bufferSize = this.ctx.sampleRate * 1.5;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            noise.loop = true;

            // Filtro passa-banda para transformar o chiado em brisa suave
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(520, this.ctx.currentTime);
            filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

            // Fade-in suave no volume para não dar clique no áudio
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.035, this.ctx.currentTime + 0.15);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();

            this.glideNode = noise;
            this.glideGain = gain;

            // 2. Sininhos natalinos sutis a cada 180ms enquanto plana
            const ringBell = () => {
                if (!this.glideNode || !this.sfxEnabled) return;
                const bellFreq = Math.random() > 0.5 ? 1567.98 : 1760.00; // Sol6 ou Lá6
                this.playTone(bellFreq, 'sine', 0.12, 0.018);
                this.bellTimer = setTimeout(ringBell, 180);
            };
            ringBell();
        } catch (e) {
            // Ignora caso o contexto de áudio ainda não esteja ativo
        }
    }

    // Encerra o som de planagem com fade-out rápido
    stopGlideSound() {
        if (this.bellTimer) {
            clearTimeout(this.bellTimer);
            this.bellTimer = null;
        }
        if (this.glideNode && this.glideGain && this.ctx) {
            try {
                const now = this.ctx.currentTime;
                this.glideGain.gain.cancelScheduledValues(now);
                this.glideGain.gain.setValueAtTime(Math.max(0.001, this.glideGain.gain.value), now);
                this.glideGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                const nodeToStop = this.glideNode;
                setTimeout(() => {
                    try { nodeToStop.stop(); } catch (e) { }
                }, 90);
            } catch (e) { }
        }
        this.glideNode = null;
        this.glideGain = null;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playTone(freq, type, duration, vol = 0.12, slideTo = null) {
        if (!this.sfxEnabled || !this.ctx || freq <= 0) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            if (slideTo) {
                osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
            }

            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            // Ignora falhas de áudio caso bloqueado pelo navegador
        }
    }

    // Som de impulso do trenó
    playJump() {
        this.playTone(220, 'square', 0.12, 0.08, 440);
    }

    // Som de coletar presente
    playGift() {
        this.playTone(523.25, 'square', 0.08, 0.1);
        setTimeout(() => this.playTone(659.25, 'square', 0.14, 0.1), 70);
    }

    // Som de coletar estrela
    playStar() {
        this.playTone(587.33, 'triangle', 0.07, 0.14);
        setTimeout(() => this.playTone(783.99, 'triangle', 0.07, 0.14), 60);
        setTimeout(() => this.playTone(1046.50, 'triangle', 0.18, 0.14), 120);
    }

    // Som ao passar por chaminé
    playPass() {
        this.playTone(392.00, 'sine', 0.08, 0.06);
    }

    // Som de colisão / Game Over
    playCrash() {
        this.playTone(180, 'sawtooth', 0.25, 0.16, 55);
        setTimeout(() => this.playTone(120, 'square', 0.35, 0.16, 40), 150);
    }

    // Loop de música de fundo chiptune

    startMusic(switchSong = false) {
        this.stopMusic();
        if (!this.musicEnabled) return;

        if (switchSong) {
            this.currentSongIndex = (this.currentSongIndex + 1) % this.songs.length;
        }
        this.noteIndex = 0;

        const playNextNote = () => {
            if (!this.musicEnabled || !this.ctx) return;

            const currentMelody = this.songs[this.currentSongIndex];
            const note = currentMelody[this.noteIndex];
            const duration = note.d * this.tempoScale; // Duração ajustada pelo ritmo

            if (note.f > 0) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(note.f, this.ctx.currentTime);
                gain.gain.setValueAtTime(0.045, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration * 0.95);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration * 0.95);
            }

            this.noteIndex++;

            // Quando termina a música atual, avança automaticamente para a próxima faixa
            if (this.noteIndex >= currentMelody.length) {
                this.noteIndex = 0;
                this.currentSongIndex = (this.currentSongIndex + 1) % this.songs.length;
            }

            this.musicTimer = setTimeout(playNextNote, duration * 1000);
        };

        playNextNote();
    }

    stopMusic() {
        if (this.musicTimer) {
            clearTimeout(this.musicTimer);
            this.musicTimer = null;
        }
    }
}

/**
 * ============================================================================
 * MOTOR PRINCIPAL DO JOGO ARCADE DE NATAL
 * ============================================================================
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Resolução interna fixa 16:10 para estética Pixel Art autêntica
const GAME_WIDTH = 640;
const GAME_HEIGHT = 400;
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Elementos de Interface
const scoreEl = document.getElementById('score-display');
const levelEl = document.getElementById('level-display');
const highscoreEl = document.getElementById('highscore-display');
const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const finalScoreEl = document.getElementById('final-score');
const finalHighscoreEl = document.getElementById('final-highscore');
const newRecordMsg = document.getElementById('new-record-msg');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const soundBtn = document.getElementById('sound-btn');
const musicBtn = document.getElementById('music-btn');

const audio = new ChiptuneAudio();

// Estado do Jogo
let gameState = 'START'; // 'START', 'PLAYING', 'GAMEOVER'
let score = 0;
let highScore = parseInt(localStorage.getItem('natal_8bit_highscore') || '0', 10);
let level = 1;
let frameCount = 0;
let gameSpeed = 3.0;
let shakeFrames = 0;
let lastTime = 0;

highscoreEl.textContent = highScore;

// Jogador (Trenó do Papai Noel + Rena)
let isHoldingJump = false;
let canJump = true; // Trava manual: só pula se tiver soltado o botão antes

const player = {
    x: 110,
    y: GAME_HEIGHT / 2 - 16,
    width: 54,
    height: 28,
    vy: 0,
    gravity: 0.12,
    glideGravity: 0.035,     // Gravidade bem leve enquanto plana
    jumpForce: -3.6,
    maxFallSpeed: 4.5,
    maxGlideFallSpeed: 1.1,  // Descida bem lenta e controlada ao planar
    angle: 0
};

// Listas de Entidades
let obstacles = [];
let collectibles = [];
let snowflakes = [];
let particles = [];
let floatingTexts = [];
let bgStars = [];
let mountainsOffset = 0;
let townOffset = 0;
let lastTopHeight = null;

// Inicializa estrelas fixas e flocos de neve
function initEnvironment() {
    bgStars = [];
    for (let i = 0; i < 45; i++) {
        bgStars.push({
            x: Math.random() * GAME_WIDTH,
            y: Math.random() * (GAME_HEIGHT * 0.65),
            size: Math.random() > 0.7 ? 3 : 2,
            twinkleSpeed: 0.03 + Math.random() * 0.05,
            phase: Math.random() * Math.PI * 2
        });
    }

    snowflakes = [];
    for (let i = 0; i < 75; i++) {
        snowflakes.push({
            x: Math.random() * GAME_WIDTH,
            y: Math.random() * GAME_HEIGHT,
            size: Math.random() > 0.6 ? 3 : 2,
            speedY: 0.7 + Math.random() * 1.4,
            speedX: -0.5 - Math.random() * 1.2
        });
    }
}

// Reinicia variáveis para nova partida
function resetGame() {
    score = 0;
    level = 1;
    gameSpeed = 3.0;
    frameCount = 0;
    shakeFrames = 0;
    lastTime = 0;

    player.y = GAME_HEIGHT / 2 - 16;
    player.vy = 0;
    player.angle = 0;
    isHoldingJump = false;
    canJump = true;
    audio.stopGlideSound();

    obstacles = [];
    collectibles = [];
    particles = [];
    floatingTexts = [];
    lastTopHeight = null;

    updateHUD();
}

function updateHUD() {
    scoreEl.textContent = score;
    levelEl.textContent = level;
    highscoreEl.textContent = highScore;
}

// Ação de voo do trenó
function flap() {
    audio.init();
    if (gameState === 'PLAYING') {
        player.vy = player.jumpForce;
        audio.playJump();
        // Partículas mágicas atrás do trenó
        for (let i = 0; i < 6; i++) {
            particles.push({
                x: player.x + 4,
                y: player.y + player.height - 4,
                vx: -1.5 - Math.random() * 2,
                vy: (Math.random() - 0.5) * 2.5,
                size: 3,
                color: Math.random() > 0.5 ? '#ffd700' : '#ffffff',
                life: 22
            });
        }
    }
}

// Cria pares de chaminés/obstáculos e itens coletáveis
function spawnEntities() {
    // 1. Garante distância horizontal mínima em pixels entre chaminés (independente da velocidade)
    const minHorizontalSpacing = Math.max(235, 290 - level * 6);
    const lastObstacle = obstacles[obstacles.length - 1];

    if (lastObstacle && (GAME_WIDTH + 20 - lastObstacle.x) < minHorizontalSpacing) {
        return; // Ainda está perto demais da chaminé anterior
    }

    const minHeight = 45;
    const gapHeight = Math.max(122, 150 - level * 2.5);
    const maxTopHeight = GAME_HEIGHT - 36 - gapHeight - minHeight;

    let topHeight;

    if (lastTopHeight === null) {
        // Primeira chaminé da partida: nasce mais centralizada
        topHeight = Math.floor(minHeight + maxTopHeight * (0.3 + Math.random() * 0.4));
    } else {
        // 2. Limita a mudança brusca de altura em relação à chaminé anterior
        const maxVerticalStep = 95; // Máximo que o vão pode subir ou descer de uma vez
        const allowedMin = Math.max(minHeight, lastTopHeight - maxVerticalStep);
        const allowedMax = Math.min(maxTopHeight, lastTopHeight + maxVerticalStep);

        topHeight = Math.floor(allowedMin + Math.random() * (allowedMax - allowedMin));
    }

    lastTopHeight = topHeight;

    const bottomY = topHeight + gapHeight;
    const bottomHeight = GAME_HEIGHT - 36 - bottomY;

    obstacles.push({
        x: GAME_WIDTH + 20,
        width: 44,
        topHeight: topHeight,
        bottomY: bottomY,
        bottomHeight: bottomHeight,
        passed: false
    });

    // Gera presente ou estrela alinhado dentro da trajetória alcançável entre os vãos
    if (Math.random() < 0.78) {
        const isStar = Math.random() < 0.28;
        collectibles.push({
            x: GAME_WIDTH + 42 + (Math.random() * 65),
            y: topHeight + gapHeight * (0.25 + Math.random() * 0.5),
            size: 18,
            type: isStar ? 'star' : 'gift',
            bobPhase: Math.random() * Math.PI * 2,
            color: ['#e63946', '#2ec4b6', '#ff9f1c'][Math.floor(Math.random() * 3)]
        });
    }
}

// Texto flutuante ao ganhar pontos
function addFloatingText(x, y, text, color) {
    floatingTexts.push({
        x, y, text, color, life: 36
    });
}

// Explosão de partículas pixel art
function spawnBurst(x, y, colors, count = 14) {
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 1.2 + Math.random() * 3.2;
        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() > 0.5 ? 4 : 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 28 + Math.random() * 10
        });
    }
}

// Verifica colisão AABB com leve margem justa para jogabilidade arcade
function checkCollision(rect1, rect2) {
    const pad = 4; // Tamanho dos colisores
    return (
        rect1.x + pad < rect2.x + rect2.width - pad &&
        rect1.x + rect1.width - pad > rect2.x + pad &&
        rect1.y + pad < rect2.y + rect2.height - pad &&
        rect1.y + rect1.height - pad > rect2.y + pad
    );
}

// Encerra partida
function triggerGameOver() {
    if (gameState === 'GAMEOVER') return;
    gameState = 'GAMEOVER';
    shakeFrames = 14;
    audio.playCrash();
    audio.stopMusic();
    audio.stopGlideSound();
    isHoldingJump = false;
    canJump = true;

    spawnBurst(player.x + player.width / 2, player.y + player.height / 2, ['#ff4d5a', '#ffd700', '#ffffff'], 24);

    let isNewRecord = false;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('natal_8bit_highscore', highScore.toString());
        isNewRecord = true;
    }

    updateHUD();
    finalScoreEl.textContent = score;
    finalHighscoreEl.textContent = highScore;

    if (isNewRecord && score > 0) {
        newRecordMsg.classList.remove('hidden');
    } else {
        newRecordMsg.classList.add('hidden');
    }

    setTimeout(() => {
        gameoverScreen.classList.remove('hidden');
    }, 450);
}

/**
 * ============================================================================
 * ATUALIZAÇÃO DA LÓGICA (UPDATE)
 * ============================================================================
 */
function update(dt = 1) {
    frameCount += dt;

    if (shakeFrames > 0) shakeFrames = Math.max(0, shakeFrames - dt);

    // Atualiza neve continuamente (inclusive na tela inicial)
    for (const flake of snowflakes) {
        flake.x += (flake.speedX - (gameState === 'PLAYING' ? gameSpeed * 0.25 : 0.3)) * dt;
        flake.y += flake.speedY * dt;
        if (flake.x < 0) flake.x = GAME_WIDTH;
        if (flake.y > GAME_HEIGHT) {
            flake.y = -4;
            flake.x = Math.random() * GAME_WIDTH;
        }
    }

    // Parallax do cenário
    const bgScroll = gameState === 'PLAYING' ? gameSpeed : 0.8;
    mountainsOffset = (mountainsOffset + bgScroll * 0.25 * dt) % 180;
    townOffset = (townOffset + bgScroll * 0.55 * dt) % 90;

    // Atualiza partículas
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
    }

    // Atualiza textos flutuantes
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 0.9 * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    if (gameState !== 'PLAYING') {
        // Flutuação suave do trenó na tela inicial
        if (gameState === 'START') {
            player.y = (GAME_HEIGHT / 2 - 20) + Math.sin(frameCount * 0.07) * 8;
        }
        return;
    }

    // Verifica se está planando (segurando o botão durante a descida)
    const isGliding = isHoldingJump && player.vy > 0;

    if (isGliding) {
        audio.startGlideSound();
    } else {
        audio.stopGlideSound();
    }

    // Física do jogador ajustada por dt
    const currentGravity = isGliding ? player.glideGravity : player.gravity;
    const currentMaxFall = isGliding ? player.maxGlideFallSpeed : player.maxFallSpeed;

    player.vy += currentGravity * dt;
    if (player.vy > currentMaxFall) {
        player.vy = currentMaxFall;
    }
    player.y += player.vy * dt;

    // Inclinação visual: nivela suavemente o trenó enquanto plana
    player.angle = isGliding
        ? 0.05
        : Math.max(-0.30, Math.min(0.40, player.vy * 0.075));

    // Partículas sutis de brilho mágico enquanto plana
    if (isGliding) {
        for (let i = 0; i < 2; i++) {
            particles.push({
                x: player.x + 2,
                y: player.y + 4 + Math.random() * (player.height - 4),
                vx: -2.2 - Math.random() * 1.2,
                vy: (Math.random() - 0.5) * 0.6,
                size: Math.random() > 0.5 ? 3 : 2,
                color: ['#ffd700', '#fff3b0', '#a8dadc'][Math.floor(Math.random() * 3)],
                life: 24
            });
        }
    }

    // Limite superior e chão nevado
    if (player.y < 6) {
        player.y = 6;
        player.vy = 0;
    }
    if (player.y + player.height >= GAME_HEIGHT - 34) {
        player.y = GAME_HEIGHT - 34 - player.height;
        triggerGameOver();
        return;
    }

    // Gera obstáculos e itens
    spawnEntities();

    // Atualiza obstáculos
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= gameSpeed * dt;

        const topBox = { x: obs.x, y: 0, width: obs.width, height: obs.topHeight };
        const botBox = { x: obs.x, y: obs.bottomY, width: obs.width, height: obs.bottomHeight };

        if (checkCollision(player, topBox) || checkCollision(player, botBox)) {
            triggerGameOver();
            return;
        }

        if (!obs.passed && obs.x + obs.width < player.x) {
            obs.passed = true;
            score += 5;
            audio.playPass();
            addFloatingText(player.x + 20, player.y - 10, '+5', '#a8dadc');
            checkLevelProgression();
            updateHUD();
        }

        if (obs.x + obs.width < -50) {
            obstacles.splice(i, 1);
        }
    }

    // Atualiza itens coletáveis (Presentes e Estrelas)
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        item.x -= gameSpeed * dt;
        item.bobPhase += 0.1 * dt;
        const currentY = item.y + Math.sin(item.bobPhase) * 5;

        const itemBox = {
            x: item.x - item.size / 2,
            y: currentY - item.size / 2,
            width: item.size,
            height: item.size
        };

        if (checkCollision(player, itemBox)) {
            if (item.type === 'star') {
                score += 25;
                audio.playStar();
                spawnBurst(item.x, currentY, ['#ffd700', '#fff3b0', '#ffffff'], 16);
                addFloatingText(item.x, currentY - 8, '+25★', '#ffd700');
            } else {
                score += 10;
                audio.playGift();
                spawnBurst(item.x, currentY, ['#ff4d5a', '#5efc82', '#ffffff'], 12);
                addFloatingText(item.x, currentY - 8, '+10', '#5efc82');
            }
            checkLevelProgression();
            updateHUD();
            collectibles.splice(i, 1);
            continue;
        }

        if (item.x < -40) {
            collectibles.splice(i, 1);
        }
    }
}

function checkLevelProgression() {
    const newLevel = Math.floor(score / 80) + 1;
    if (newLevel > level) {
        level = newLevel;
        gameSpeed = Math.min(5.6, 3.0 + (level - 1) * 0.25);
        addFloatingText(GAME_WIDTH / 2 - 40, 80, `NÍVEL ${level}!`, '#4ea8de');
    }
}

/**
 * ============================================================================
 * RENDERIZAÇÃO PIXEL ART NO CANVAS (DRAW)
 * ============================================================================
 */
function drawPixelRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Desenha o Trenó do Papai Noel + Rena em estilo 8-bit
function drawSantaSleigh() {
    ctx.save();
    ctx.translate(Math.round(player.x + player.width / 2), Math.round(player.y + player.height / 2));
    ctx.rotate(player.angle);

    const ox = -player.width / 2;
    const oy = -player.height / 2;

    // --- BRILHO MÁGICO AO PLANAR ---
    const isGliding = gameState === 'PLAYING' && isHoldingJump && player.vy > 0;
    if (isGliding) {
        const pulse = 0.18 + Math.sin(frameCount * 0.25) * 0.06;
        ctx.fillStyle = `rgba(255, 215, 0, ${pulse.toFixed(2)})`;
        // Aura externa em formato escalonado (estilo pixel art)
        ctx.fillRect(ox - 4, oy + 2, player.width + 8, player.height - 2);
        ctx.fillRect(ox, oy - 2, player.width, player.height + 6);

        // Brilho intenso nos patins dourados
        drawPixelRect(ox, oy + 23, 33, 5, 'rgba(255, 243, 176, 0.7)');
    }

    // --- TRENÓ VERMELHO ---
    // Patins dourados do trenó
    drawPixelRect(ox + 2, oy + 24, 28, 3, '#ffd700');
    drawPixelRect(ox + 28, oy + 20, 4, 5, '#ffd700');
    drawPixelRect(ox + 8, oy + 20, 3, 4, '#b8860b');
    drawPixelRect(ox + 20, oy + 20, 3, 4, '#b8860b');

    // Corpo do trenó
    drawPixelRect(ox + 2, oy + 12, 26, 9, '#d90429');
    drawPixelRect(ox + 0, oy + 9, 8, 6, '#ef233c');
    drawPixelRect(ox + 2, oy + 12, 26, 2, '#ffd700'); // Friso dourado

    // Saco de presentes verde atrás
    drawPixelRect(ox + 4, oy + 4, 10, 9, '#2b9348');
    drawPixelRect(ox + 6, oy + 2, 6, 3, '#55a630');

    // --- PAPAI NOEL ---
    // Corpo vermelho
    drawPixelRect(ox + 14, oy + 6, 9, 8, '#ef233c');
    // Cabeça e barba branca
    drawPixelRect(ox + 15, oy + 1, 7, 6, '#ffccd5');
    drawPixelRect(ox + 16, oy + 4, 7, 4, '#ffffff');
    // Gorro de Natal
    drawPixelRect(ox + 14, oy - 2, 8, 3, '#d90429');
    drawPixelRect(ox + 12, oy - 1, 3, 3, '#ffffff'); // Pompom

    // Rédea dourada até a rena
    drawPixelRect(ox + 24, oy + 11, 14, 2, '#ffd700');

    // --- RENA VOADORA ---
    const gallop = Math.sin(frameCount * 0.35) > 0 ? 1 : -1;
    // Corpo da rena
    drawPixelRect(ox + 36, oy + 11, 12, 7, '#9c6644');
    // Pescoço e cabeça
    drawPixelRect(ox + 44, oy + 5, 7, 7, '#b08968');
    // Chifres
    drawPixelRect(ox + 44, oy + 1, 2, 4, '#e6ccb2');
    drawPixelRect(ox + 42, oy + 2, 4, 2, '#e6ccb2');
    // Nariz vermelho brilhante (Rudolph!)
    drawPixelRect(ox + 51, oy + 7, 3, 3, '#ff002b');
    // Pernas animadas
    drawPixelRect(ox + 36, oy + 18, 3, 4 + gallop, '#7f5539');
    drawPixelRect(ox + 45, oy + 18, 3, 4 - gallop, '#7f5539');

    ctx.restore();
}

// Desenha uma chaminé de tijolos com neve no topo
function drawChimney(x, y, w, h, isTop) {
    if (h <= 0) return;
    // Corpo de tijolos
    drawPixelRect(x + 3, y, w - 6, h, '#9e2a2b');
    drawPixelRect(x + 3, y, 6, h, '#b83335'); // Luz lateral

    // Detalhes de tijolos
    ctx.fillStyle = '#6b1819';
    for (let by = y + 6; by < y + h - 6; by += 10) {
        ctx.fillRect(Math.round(x + 5), Math.round(by), w - 10, 2);
    }

    // Borda da chaminé + camada de neve
    const rimY = isTop ? y + h - 14 : y;
    drawPixelRect(x, rimY, w, 14, '#781d1e');
    if (!isTop) {
        drawPixelRect(x - 2, rimY - 3, w + 4, 7, '#ffffff');
        drawPixelRect(x + 4, rimY + 4, 8, 4, '#caf0f8');
        drawPixelRect(x + w - 14, rimY + 4, 10, 5, '#caf0f8');
    } else {
        drawPixelRect(x - 2, rimY + 10, w + 4, 6, '#caf0f8');
    }
}

// Desenha Presentes e Estrelas
function drawCollectible(item) {
    const x = Math.round(item.x);
    const y = Math.round(item.y + Math.sin(item.bobPhase) * 5);

    if (item.type === 'gift') {
        // Caixa de presente
        drawPixelRect(x - 9, y - 9, 18, 18, item.color);
        // Fita dourada vertical e horizontal
        drawPixelRect(x - 2, y - 9, 4, 18, '#ffd700');
        drawPixelRect(x - 9, y - 2, 18, 4, '#ffd700');
        // Laço no topo
        drawPixelRect(x - 5, y - 12, 4, 3, '#ffd700');
        drawPixelRect(x + 1, y - 12, 4, 3, '#ffd700');
    } else {
        // Estrela 8-bit brilhante
        const pulse = Math.sin(frameCount * 0.2) > 0 ? '#ffd700' : '#fff3b0';
        drawPixelRect(x - 2, y - 10, 4, 20, pulse);
        drawPixelRect(x - 10, y - 2, 20, 4, pulse);
        drawPixelRect(x - 6, y - 6, 12, 12, '#ffbe0b');
        drawPixelRect(x - 2, y - 2, 4, 4, '#ffffff');
    }
}

// Desenha o cenário noturno em camadas
function drawBackground() {
    // Gradiente do céu noturno
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    skyGrad.addColorStop(0, '#070d24');
    skyGrad.addColorStop(0.65, '#132654');
    skyGrad.addColorStop(1, '#1d356e');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Lua Cheia Pixel Art
    drawPixelRect(510, 42, 44, 44, '#fff3b0');
    drawPixelRect(506, 48, 52, 32, '#fff3b0');
    drawPixelRect(516, 38, 32, 52, '#fff3b0');
    // Crateras sutis
    drawPixelRect(520, 52, 8, 8, '#f4e285');
    drawPixelRect(538, 66, 6, 6, '#f4e285');

    // Estrelas piscando
    for (const s of bgStars) {
        const alpha = 0.4 + 0.6 * Math.abs(Math.sin(frameCount * s.twinkleSpeed + s.phase));
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }

    // Camada 1: Montanhas nevadas distantes (largura 180 -> precisa de até i < 6 para cobrir 640 + 180)
    ctx.fillStyle = '#273963';
    for (let i = 0; i < 6; i++) {
        const mx = Math.round(i * 180 - mountainsOffset);
        ctx.beginPath();
        ctx.moveTo(mx, GAME_HEIGHT - 34);
        ctx.lineTo(mx + 90, GAME_HEIGHT - 165);
        ctx.lineTo(mx + 180, GAME_HEIGHT - 34);
        ctx.fill();

        // Topo nevado da montanha
        ctx.fillStyle = '#6c8ebf';
        ctx.beginPath();
        ctx.moveTo(mx + 90, GAME_HEIGHT - 165);
        ctx.lineTo(mx + 64, GAME_HEIGHT - 118);
        ctx.lineTo(mx + 82, GAME_HEIGHT - 125);
        ctx.lineTo(mx + 96, GAME_HEIGHT - 114);
        ctx.lineTo(mx + 116, GAME_HEIGHT - 118);
        ctx.fill();
        ctx.fillStyle = '#273963';
    }

    // Camada 2: Pinheiros (espaçamento 90 -> precisa de até i < 10 para cobrir 640 + 90)
    for (let i = 0; i < 10; i++) {
        const tx = Math.round(i * 90 - townOffset);
        // Pinheiro pixel art
        drawPixelRect(tx + 18, GAME_HEIGHT - 48, 6, 14, '#3d2616');
        drawPixelRect(tx + 8, GAME_HEIGHT - 60, 26, 12, '#1b4332');
        drawPixelRect(tx + 12, GAME_HEIGHT - 72, 18, 12, '#2d6a4f');
        drawPixelRect(tx + 16, GAME_HEIGHT - 82, 10, 10, '#40916c');
        // Neve no topo do pinheiro
        drawPixelRect(tx + 18, GAME_HEIGHT - 84, 6, 4, '#ffffff');
    }

    // Chão Nevado Principal
    drawPixelRect(0, GAME_HEIGHT - 34, GAME_WIDTH, 34, '#e0fbfc');
    drawPixelRect(0, GAME_HEIGHT - 34, GAME_WIDTH, 6, '#ffffff');
    drawPixelRect(0, GAME_HEIGHT - 14, GAME_WIDTH, 14, '#98c1d9');
}

function draw() {
    ctx.save();

    // Efeito de tremor na tela ao colidir
    if (shakeFrames > 0) {
        const dx = (Math.random() - 0.5) * 8;
        const dy = (Math.random() - 0.5) * 8;
        ctx.translate(dx, dy);
    }

    // 1. Cenário
    drawBackground();

    // 2. Obstáculos (Chaminés)
    for (const obs of obstacles) {
        drawChimney(obs.x, 0, obs.width, obs.topHeight, true);
        drawChimney(obs.x, obs.bottomY, obs.width, obs.bottomHeight, false);
    }

    // 3. Itens Coletáveis
    for (const item of collectibles) {
        drawCollectible(item);
    }

    // 4. Jogador (Trenó)
    drawSantaSleigh();

    // 5. Partículas mágicas
    for (const p of particles) {
        drawPixelRect(p.x, p.y, p.size, p.size, p.color);
    }

    // 6. Flocos de Neve em primeiro plano
    ctx.fillStyle = '#ffffff';
    for (const flake of snowflakes) {
        ctx.fillRect(Math.round(flake.x), Math.round(flake.y), flake.size, flake.size);
    }

    // 7. Textos Flutuantes de Pontuação
    ctx.font = '10px "Press Start 2P", monospace';
    for (const ft of floatingTexts) {
        ctx.fillStyle = '#000000';
        ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }

    ctx.restore();
}

// Loop Principal independente de taxa de atualização (normalizado para 60 FPS)
function gameLoop(timestamp = 0) {
    if (!lastTime) lastTime = timestamp;
    // Trava dt em no máximo 3 para evitar saltos gigantes se o jogador trocar de aba
    const dt = Math.min((timestamp - lastTime) / (1000 / 60), 3);
    lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(gameLoop);
}

/**
 * ============================================================================
 * EVENTOS DE CONTROLE (TECLADO, MOUSE E TOQUE)
 * ============================================================================
 */
function startNewGame() {
    audio.init();
    resetGame();
    gameState = 'PLAYING';
    startScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    audio.startMusic(true);
    flap();
}

startBtn.addEventListener('click', startNewGame);
restartBtn.addEventListener('click', startNewGame);

// Botões de Áudio
soundBtn.addEventListener('click', () => {
    audio.init();
    audio.sfxEnabled = !audio.sfxEnabled;
    if (!audio.sfxEnabled) audio.stopGlideSound(); // Garante que o vento pare na hora se mutar planando
    soundBtn.textContent = audio.sfxEnabled ? '🔊 SOM: LIGADO' : '🔇 SOM: MUDO';
});

musicBtn.addEventListener('click', () => {
    audio.init();
    audio.musicEnabled = !audio.musicEnabled;
    musicBtn.textContent = audio.musicEnabled ? '🎵 MÚSICA: LIGADA' : '🎵 MÚSICA: MUDA';
    if (audio.musicEnabled && gameState === 'PLAYING') {
        audio.startMusic();
    } else {
        audio.stopMusic();
    }
});

// Inicialização
window.onload = () => {
    initEnvironment();
    requestAnimationFrame(gameLoop);
};

// Controle via Teclado (pressionar)
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        isHoldingJump = true;

        // Só executa o impulso se o jogador soltou a tecla desde o último pulo
        if (!canJump) return;
        canJump = false;

        if (gameState === 'PLAYING') {
            flap();
        } else if (gameState === 'START') {
            startNewGame();
        } else if (gameState === 'GAMEOVER' && !gameoverScreen.classList.contains('hidden')) {
            startNewGame();
        }
    }
});

// Controle via Teclado (soltar)
window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        isHoldingJump = false;
        canJump = true; // Libera para o próximo pulo
    }
});

// Controle via Mouse e Toque no Canvas
canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    isHoldingJump = true;

    if (!canJump) return;
    canJump = false;

    if (gameState === 'PLAYING') {
        flap();
    }
});

window.addEventListener('pointerup', () => {
    isHoldingJump = false;
    canJump = true;
});

window.addEventListener('pointercancel', () => {
    isHoldingJump = false;
    canJump = true;
});

// Garante que não trave se a janela perder o foco (ex: Alt+Tab)
window.addEventListener('blur', () => {
    isHoldingJump = false;
    canJump = true;
    lastTime = 0;
});