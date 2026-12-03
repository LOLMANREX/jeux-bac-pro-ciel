export const ASSISTANT_QUICK_QUESTIONS = Object.freeze([
  {
    id: 'q_ip_vlan',
    label: '🌐 IP & VLAN',
    prompt: 'Comment configurer un VLAN 802.1Q et un masque IPv4 /24 ?'
  },
  {
    id: 'q_ohm',
    label: '⚡ Loi d’Ohm',
    prompt: 'Rappelle-moi la loi d’Ohm et le code couleurs des composants'
  },
  {
    id: 'q_debian',
    label: '🐧 Linux Debian',
    prompt: 'Quelles sont les commandes Linux Debian essentielles ?'
  },
  {
    id: 'q_fibre',
    label: '🔆 Fibre optique',
    prompt: 'Quelle différence entre fibre monomode et multimode ?'
  },
  {
    id: 'q_jeu',
    label: '🎮 Fonctions du jeu',
    prompt: 'Comment gagner des CIEL Coins et utiliser la tablette TAB ?'
  }
]);

export const CIEL_KNOWLEDGE_BASE = Object.freeze([
  {
    id: 'ipv4_cidr',
    category: 'Réseaux & Adressage',
    title: 'Adressage IPv4, CIDR et sous-réseaux',
    keywords: ['ip', 'ipv4', 'cidr', 'masque', 'subnet', 'sous-reseau', 'sous reseau', 'passerelle', 'broadcast', '/24', '/26', '/16', 'adresse'],
    answer: 'En IPv4, un masque CIDR (/24 = 255.255.255.0) sépare la partie réseau de la partie hôte. Nombre d’hôtes utilisables = 2^(32 - prefixe) - 2 (on retire l’adresse réseau et le broadcast). Exemples : /24 -> 254 hôtes ; /25 -> 126 hôtes ; /26 -> 62 hôtes ; /30 -> 2 hôtes (liaison point-à-point).',
    tips: 'Astuce : tape directement une adresse comme "192.168.10.0/24" pour obtenir son calcul instantané.'
  },
  {
    id: 'vlan_8021q',
    category: 'Réseaux & Commutation',
    title: 'VLAN IEEE 802.1Q et ports Access / Trunk',
    keywords: ['vlan', '802.1q', 'trunk', 'access', 'switch', 'commutateur', 'cisco', 'switchport', 'tag', 'trame'],
    answer: 'Un VLAN segmente logiquement un réseau de couche 2 (domaine de broadcast isolé). Un port Access appartient à 1 seul VLAN (vers un PC). Un port Trunk transporte plusieurs VLAN entre switchs/routeurs en ajoutant une étiquette IEEE 802.1Q (4 octets) dans la trame Ethernet.',
    tips: 'Commandes Cisco : "vlan 10" -> "name DATA" -> "interface gi0/1" -> "switchport mode trunk" -> "switchport trunk allowed vlan 10,20".'
  },
  {
    id: 'osi_tcpip',
    category: 'Réseaux & Protocoles',
    title: 'Modèle OSI, TCP/IP et ports standards',
    keywords: ['osi', 'tcp', 'udp', 'modele', 'couche', 'port', 'ssh', 'http', 'https', 'ftp', 'smtp', 'rdp', 'couches'],
    answer: 'Les 7 couches OSI : 1 Physique (câble/fibre), 2 Liaison (MAC/Switch), 3 Réseau (IP/Routeur), 4 Transport (TCP fiable / UDP rapide), 5 Session, 6 Présentation, 7 Application. Ports clés : FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, HTTPS 443, RDP 3389.',
    tips: 'Moyen mnémotechnique OSI (1->7) : Pour Les Réseaux Tout Se Passe Automatiquement.'
  },
  {
    id: 'dhcp_dns_nat',
    category: 'Services Réseau',
    title: 'DHCP (DORA), DNS et NAT/PAT',
    keywords: ['dhcp', 'dns', 'nat', 'pat', 'dora', 'bail', 'resolution', 'domaine', 'ip dynamique'],
    answer: 'DHCP attribue automatiquement IP, masque, passerelle et DNS selon le cycle DORA : Discover, Offer, Request, Acknowledge. Le DNS traduit un nom de domaine (ex: atelier.local) en adresse IP. Le NAT/PAT traduit les adresses privées (RFC 1918 : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) vers une IP publique.',
    tips: 'Sur Linux Debian, "ip a" et "cat /etc/resolv.conf" permettent de vérifier bail et DNS.'
  },
  {
    id: 'ohm_law',
    category: 'Électronique & Mesures',
    title: 'Loi d’Ohm, Puissance électrique et Énergie',
    keywords: ['ohm', 'tension', 'courant', 'intensite', 'resistance', 'puissance', 'watt', 'volt', 'ampere', 'u=r*i', 'p=u*i'],
    answer: 'Loi d’Ohm : U = R × I (U en Volts V, R en Ohms Ω, I en Ampères A). On en déduit I = U / R et R = U / I. Puissance électrique : P = U × I (en Watts W), ou P = R × I². Énergie : E = P × t (en Joules ou Wh).',
    tips: 'Astuce : tape "U=12 R=220" pour calculer automatiquement l’intensité I et la puissance P.'
  },
  {
    id: 'components',
    category: 'Composants Électroniques',
    title: 'Résistance, Condensateur, Diode, LED et Fusible',
    keywords: ['composant', 'composants', 'condensateur', 'diode', 'led', 'fusible', 'transistor', 'code couleur', 'couleurs', 'anneaux'],
    answer: 'Résistance : limite le courant (code 4 anneaux : Noir 0, Marron 1, Rouge 2, Orange 3, Jaune 4, Vert 5, Bleu 6, Violet 7, Gris 8, Blanc 9). Condensateur : stocke une charge (Farads F), filtre/lisse une tension. Diode : ne laisse passer le courant que de l’Anode (+) vers la Cathode (-). Fusible : protège contre les surintensités en fondant.',
    tips: 'Utilise le décodeur de résistances dans Outils CIEL (Tablette TAB) pour vérifier un code 4 anneaux !'
  },
  {
    id: 'oscillo_multi',
    category: 'Mesures & Instrumentation',
    title: 'Oscilloscope et Multimètre en TP',
    keywords: ['oscilloscope', 'multimetre', 'frequence', 'periode', 'sinus', 'crete', 'division', 'v/div', 'ms/div', 'signal'],
    answer: 'À l’oscilloscope : la période T = nb_divisions_H × base_de_temps (s/div), la fréquence f = 1 / T (en Hz), et l’amplitude crête Umax = nb_divisions_V × calibre (V/div). Au multimètre : voltmètre en dérivation (parallèle), ampèremètre en série, ohmmètre hors tension !',
    tips: 'Rappel sécurité : ne jamais mesurer une résistance sur un circuit sous tension.'
  },
  {
    id: 'soldering_esd',
    category: 'Brasure & Maintenance PC',
    title: 'Brasure PCB sans plomb et protection ESD',
    keywords: ['brasure', 'soudure', 'souder', 'pcb', 'esd', 'bracelet', 'etain', 'flux', 'post', 'ram', 'bios'],
    answer: 'Pour une brasure PCB sans plomb (RoHS), régler la station entre 350°C et 370°C : chauffer simultanément la pastille et la patte pendant 2 à 3 secondes, apporter l’étain puis retirer le fil avant le fer. Toujours porter le bracelet antistatique ESD relié à la terre avant de manipuler carte mère, CPU ou RAM.',
    tips: 'Une bonne brasure forme un cône brillant et concave, jamais une boule terne.'
  },
  {
    id: 'debian_files',
    category: 'Linux Debian — Fichiers',
    title: 'Commandes Linux Debian de navigation et fichiers',
    keywords: ['linux', 'debian', 'commande', 'commandes', 'ls', 'cd', 'pwd', 'mkdir', 'cp', 'mv', 'rm', 'cat', 'grep', 'find', 'nano'],
    answer: 'Navigation & fichiers Debian : "pwd" (dossier courant), "ls -la" (lister avec fichiers cachés/droits), "cd /etc" (changer de dossier), "mkdir -p" (créer arborescence), "cp -r" (copier), "mv" (déplacer/renommer), "rm -rf" (supprimer), "cat / less" (lire), "grep -rn" (chercher texte), "nano" (éditer).',
    tips: 'Toujours vérifier son chemin avec "pwd" avant d’exécuter un "rm" en root/sudo.'
  },
  {
    id: 'debian_admin',
    category: 'Linux Debian — Système & Droits',
    title: 'Droits chmod/chown, paquets apt et services systemd',
    keywords: ['chmod', 'chown', 'apt', 'sudo', 'systemctl', 'service', 'droits', 'permissions', 'paquet', 'ufw'],
    answer: 'Administration Debian : "sudo apt update && sudo apt upgrade" (mettre à jour), "sudo apt install <paquet>" (installer), "chmod 750 fichier" (rwxr-x--- : 4=lecture, 2=écriture, 1=exécution), "chown user:group fichier" (propriétaire), "sudo systemctl status/restart <service>" (services), "sudo ufw status" (pare-feu).',
    tips: 'En binaire : rwx = 7, rw- = 6, r-x = 5, r-- = 4.'
  },
  {
    id: 'debian_net',
    category: 'Linux Debian — Réseau',
    title: 'Diagnostic réseau sous Linux Debian',
    keywords: ['ip a', 'ip r', 'ss', 'ping', 'traceroute', 'dig', 'nmap', 'interfaces', 'nmcli', 'tcpdump'],
    answer: 'Outils réseau Debian : "ip a" (interfaces et IP), "ip r" (table de routage / passerelle), "ping -c 4 <ip>" (connectivité ICMP), "ss -tulnp" (ports TCP/UDP ouverts et processus), "dig <domaine>" (résolution DNS), "traceroute <ip>" (sauts réseau), "sudo tcpdump -i eth0" (capture de paquets).',
    tips: 'La configuration réseau statique classique se trouve dans /etc/network/interfaces ou NetworkManager (nmcli).'
  },
  {
    id: 'fiber_optic',
    category: 'Fibre Optique & Support Physique',
    title: 'Fibre optique : Monomode vs Multimode, connecteurs et soudure',
    keywords: ['fibre', 'optique', 'monomode', 'multimode', 'os2', 'om3', 'om4', 'lc', 'sc', 'otdr', 'sfp', 'photometre', 'db', 'attenuation'],
    answer: 'Fibre Multimode (cœur 50/125 µm ou 62,5/125 µm, gaine turquoise OM3/OM4, LED/VCSEL 850 nm) : courtes distances < 550 m (bâtiment/baie). Fibre Monomode (cœur 9/125 µm, gaine jaune OS2, laser 1310/1550 nm) : longues distances jusqu’à plusieurs dizaines de km. Connecteurs courants : LC (SFP), SC, ST.',
    tips: 'Un réflectomètre OTDR localise cassures et épissures ; une perte d’épissure par fusion doit rester < 0,1 dB.'
  },
  {
    id: 'rj45_cabling',
    category: 'Câblage Cuivre & PoE',
    title: 'Norme RJ45 T568B, catégories Ethernet et PoE',
    keywords: ['rj45', 't568b', 't568a', 'ethernet', 'cat6', 'cat6a', 'poe', 'brassage', 'baie', 'patch'],
    answer: 'Brochage RJ45 T568B (1 à 8) : 1 Blanc-Orange, 2 Orange, 3 Blanc-Vert, 4 Bleu, 5 Blanc-Bleu, 6 Vert, 7 Blanc-Marron, 8 Marron. Cat6/Cat6A supportent jusqu’à 10 Gbit/s (jusqu’à 55 m en Cat6, 100 m en Cat6A). Le PoE (IEEE 802.3af/at/bt) alimente bornes Wi-Fi, caméras IP et téléphones via le câble Ethernet.',
    tips: 'Retiens les paires actives en 100BASE-TX : broches 1-2 (émission) et 3-6 (réception).'
  },
  {
    id: 'cyber_soc',
    category: 'Cybersécurité & SOC',
    title: 'Analyse SOC, pare-feu, IDS/IPS et durcissement',
    keywords: ['cyber', 'soc', 'pare-feu', 'firewall', 'ids', 'ips', 'quarantaine', 'attaque', 'ddos', 'phishing', 'ssh', 'cle'],
    answer: 'En cybersécurité (épreuve U305), un SOC surveille les journaux (logs) pour détecter les anomalies : scan de ports, force brute SSH, élévation de privilèges. Réflexes : isoler le poste compromis (VLAN quarantaine), bloquer l’IP source sur le pare-feu/IPS, forcer l’authentification par clé SSH et appliquer les correctifs.',
    tips: 'La règle d’or : principe du moindre privilège et sauvegardes 3-2-1 hors ligne.'
  },
  {
    id: 'dmx_audiovisuel',
    category: 'Audiovisuel & DMX512',
    title: 'Protocole DMX512, univers et régie scène',
    keywords: ['dmx', 'dmx512', 'audiovisuel', 'projecteur', 'canaux', 'univers', 'xlr', 'regie', 'son', 'lumiere'],
    answer: 'Le protocole DMX512 pilote les projecteurs scéniques via une liaison série différentielle RS-485 sur câble XLR 3 ou 5 broches (avec bouchon terminateur 120 Ω en bout de chaîne). Un univers DMX contient 512 canaux (valeurs 0 à 255). Chaque projecteur occupe une plage d’adresses sans chevauchement.',
    tips: 'Exemple : si le projecteur 1 est à l’adresse 1 et utilise 6 canaux, le suivant démarre à l’adresse 7.'
  },
  {
    id: 'game_professor_tps',
    category: 'Atelier CIEL 3D — Progression',
    title: 'Professeur CIEL, les 9 TP 3D et le Diplôme',
    keywords: ['professeur', 'tp', 'tps', 'note', 'notes', 'moyenne', 'diplome', 'atelier', 'ascension', 'prestige'],
    answer: 'Dans Atelier CIEL 3D, parle au Professeur CIEL avec [E] pour suivre ta progression. Valide les TP sur les postes 3D de l’atelier (Oscilloscope, Brasure PCB, Électronique, Cybersécurité SOC, Baie Réseau/VLAN, Brassage, Hardware PC, DMX512, Studio Régie). Obtenir 20/20 partout débloque les Skins Divins et l’Ascension !',
    tips: 'Toutes tes notes, CIEL Coins et sauvegardes sont persistées sur ton compte élève.'
  },
  {
    id: 'game_tablet_formative',
    category: 'Atelier CIEL 3D — Tablette',
    title: 'Tablette Interactive CIEL (touche TAB)',
    keywords: ['tab', 'tablette', 'formative', 'campus map', 'outils', 'waypoint', 'repere'],
    answer: 'Appuie sur [TAB] (ou le bouton Tablette sur mobile / montre VR) pour ouvrir la Tablette CIEL OS : 1) CIEL Formative (8 TP QCM/saisie avec indices et récompenses CC uniques), 2) Campus Map multi-étages (repères & téléportation vers les postes TP), 3) Notes & Suivi, 4) Outils CIEL (calculateur IPv4/CIDR, résistances, mémo Linux/Cisco).',
    tips: 'La Tablette se ferme à tout moment avec TAB ou Échap sans couper ta partie.'
  },
  {
    id: 'game_coins_shop',
    category: 'Atelier CIEL 3D — Économie & Casier',
    title: 'CIEL Coins, Boutique et Casier 3D',
    keywords: ['coin', 'coins', 'ciel coins', 'cc', 'boutique', 'shop', 'casier', 'locker', 'skin', 'pet', 'aura', 'gagner'],
    answer: 'Tu gagnes des CIEL Coins (🪙 CC) en réussissant les TP 3D, les TP CIEL Formative, les mini-jeux des PC (Démineur, Snake, PCB Defense jusqu’à +160 CC par palier, Tank Arena +50 CC en 1v1), l’Arène de Combat et le mode Survie. Dépense-les dans la Boutique [B] et équipe skins, Pets 3D et auras dans ton Casier [C] !',
    tips: 'Les paliers de vagues de PCB Defense sont enregistrés sur ton compte serveur (anti-doublon).'
  },
  {
    id: 'game_pc_apps',
    category: 'Atelier CIEL 3D — PC CIEL OS',
    title: 'Applications des PC virtuels (CIEL OS)',
    keywords: ['pc', 'ciel os', 'demineur', 'pcb defense', 'tank', 'tank arena', 'snake', 'tetris', 'terminal', 'assistant', 'jeu', 'jeux'],
    answer: 'Sur chaque bureau PC [E], CIEL OS propose 8 jeux (Cyber Snake, Démineur Pro 3 niveaux, CIEL-Blocks, Casse-Briques, Flappy Packet, 2048, PCB Defense avec tourelles & sauvegarde serveur, Tank Arena Solo IA & Duel Multi 1v1 WebSocket) ainsi que le Terminal, le Bloc-Notes, les Scores et cet Assistant CIEL.',
    tips: 'En Duel Multi 1v1 sur Tank Arena, deux élèves connectés sur n’importe quels PC du salon s’affrontent en direct !'
  },
  {
    id: 'game_modes_vr',
    category: 'Atelier CIEL 3D — Modes & VR',
    title: 'Arène de Combat, Survie Horreur et VR Quest 3S',
    keywords: ['combat', 'arene', 'survie', 'horreur', 'colle', 'vr', 'quest', 'casque', 'webxr', 'editeur', 'map'],
    answer: 'Atelier CIEL 3D intègre l’Arène de Combat (8 armes CIEL, Solo ou PvP), le mode Survie Horreur en Salle de Colle, le chat vocal de proximité [V], l’éditeur de map multi-étages et le support complet WebXR Meta Quest 3S (mains articulées, montre VR, tir à 2 mains et interaction directe sur les écrans PC).',
    tips: 'Utilise le mode Plein Écran Confort sur PC si tu veux jouer confortablement aux mini-jeux.'
  },
  {
    id: 'greeting',
    category: 'Assistant CIEL',
    title: 'Bienvenue sur Assistant CIEL',
    keywords: ['bonjour', 'salut', 'hello', 'aide', 'help', 'qui es tu', 'merci', 'coucou'],
    answer: 'Salut ! Je suis l’Assistant CIEL IA hors-ligne du plateau U300. Pose-moi tes questions sur le programme Bac Pro CIEL (IP/VLAN, loi d’Ohm, composants, Linux Debian, fibre optique, DMX512, cybersécurité) ou sur le fonctionnement du jeu !',
    tips: 'Tu peux aussi cliquer sur les boutons de questions rapides juste en dessous.'
  }
]);

function normalizeQuery(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9/.=+*:\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tryComputeInlineIpv4(raw) {
  const m = String(raw || '').match(/(\d{1,3}(?:\.\d{1,3}){3})\s*\/\s*(\d{1,2})/);
  if (!m) return null;
  const octets = m[1].split('.').map(Number);
  const prefix = Number(m[2]);
  if (octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255) || prefix < 0 || prefix > 32) {
    return null;
  }
  const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const fmt = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const hosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2;
  return {
    ok: true,
    matchedId: 'calc_ipv4',
    category: 'Calculateur IPv4 Instantané',
    title: `Analyse ${m[1]}/${prefix}`,
    answer: `Masque : ${fmt(maskInt)} | Adresse réseau : ${fmt(netInt)} | Broadcast : ${fmt(bcastInt)} | Hôtes utilisables : ${hosts}.`,
    tips: 'Calcul réalisé 100 % hors-ligne par Assistant CIEL.'
  };
}

function tryComputeInlineOhm(raw) {
  const clean = String(raw || '').replace(/,/g, '.');
  const uMatch = clean.match(/\bu\s*=\s*(\d+(?:\.\d+)?)/i);
  const rMatch = clean.match(/\br\s*=\s*(\d+(?:\.\d+)?)/i);
  const iMatch = clean.match(/\bi\s*=\s*(\d+(?:\.\d+)?)/i);
  if (uMatch && rMatch) {
    const u = Number(uMatch[1]);
    const r = Number(rMatch[1]);
    if (r > 0) {
      const i = u / r;
      const p = u * i;
      return {
        ok: true,
        matchedId: 'calc_ohm',
        category: 'Calculateur Loi d’Ohm',
        title: `Calcul U = ${u} V, R = ${r} Ω`,
        answer: `Intensité I = U / R = ${i.toFixed(4)} A (${(i * 1000).toFixed(2)} mA) | Puissance P = U × I = ${p.toFixed(3)} W.`,
        tips: 'Vérifie que la résistance supporte cette puissance (standard 0,25 W).'
      };
    }
  }
  if (iMatch && rMatch) {
    const i = Number(iMatch[1]);
    const r = Number(rMatch[1]);
    const u = r * i;
    const p = u * i;
    return {
      ok: true,
      matchedId: 'calc_ohm',
      category: 'Calculateur Loi d’Ohm',
      title: `Calcul I = ${i} A, R = ${r} Ω`,
      answer: `Tension U = R × I = ${u.toFixed(3)} V | Puissance P = U × I = ${p.toFixed(3)} W.`,
      tips: 'Loi d’Ohm : U = R × I.'
    };
  }
  return null;
}

export function askCielAssistant(rawQuery) {
  const raw = String(rawQuery || '').trim();
  if (!raw) {
    return {
      ok: true,
      matchedId: 'empty',
      category: 'Assistant CIEL',
      title: 'Question vide',
      answer: 'Pose une question sur le Bac Pro CIEL (IP, VLAN, Loi d’Ohm, Linux Debian, Fibre optique, DMX512) ou sur les fonctionnalités d’Atelier CIEL 3D !',
      tips: 'Clique sur un bouton de suggestion rapide ou tape un calcul comme 192.168.1.0/24.'
    };
  }

  const ipv4Calc = tryComputeInlineIpv4(raw);
  if (ipv4Calc) return ipv4Calc;

  const ohmCalc = tryComputeInlineOhm(raw);
  if (ohmCalc) return ohmCalc;

  const norm = normalizeQuery(raw);
  const tokens = norm.split(' ').filter((t) => t.length >= 2);

  let bestEntry = null;
  let bestScore = 0;

  for (const entry of CIEL_KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      const nkw = normalizeQuery(kw);
      if (!nkw) continue;
      if (norm.includes(nkw)) {
        score += nkw.includes(' ') ? 6 : 4;
      } else {
        for (const tok of tokens) {
          if (nkw === tok) score += 3;
          else if (tok.length >= 4 && (nkw.includes(tok) || tok.includes(nkw))) score += 1.5;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 2) {
    return {
      ok: true,
      matchedId: bestEntry.id,
      category: bestEntry.category,
      title: bestEntry.title,
      answer: bestEntry.answer,
      tips: bestEntry.tips || ''
    };
  }

  return {
    ok: true,
    matchedId: 'fallback',
    category: 'Assistant CIEL Hors-Ligne',
    title: 'Précise ta demande CIEL',
    answer: 'Je peux répondre sur : Adressage IPv4/CIDR, VLAN 802.1Q, Loi d’Ohm & composants, Oscilloscope & brasure PCB, Commandes Linux Debian, Fibre optique & RJ45 T568B, Cybersécurité SOC, DMX512, ainsi que les TP 3D, Tablette TAB, CIEL Coins, PCB Defense et Tank Arena.',
    tips: 'Essaie un mot-clé précis comme "VLAN", "Loi d’Ohm", "Debian", "Fibre", "PCB Defense" ou "192.168.10.0/24".'
  };
}

export class CielAssistantState {
  constructor(playerName = 'Eleve_CIEL') {
    this.playerName = playerName;
    this.input = '';
    this.scrollOffset = 0;
    this.messages = [
      {
        role: 'assistant',
        title: 'Assistant CIEL IA (Hors-Ligne)',
        text: 'Bonjour ! Pose-moi une question sur le Bac Pro CIEL (IP/VLAN, Ohm, Debian, Fibre) ou sur le jeu.'
      }
    ];
  }

  submitQuestion(rawText = this.input) {
    const clean = String(rawText ?? '').trim();
    if (!clean) return null;
    this.input = '';
    this.messages.push({
      role: 'user',
      title: this.playerName || 'Élève',
      text: clean
    });
    const res = askCielAssistant(clean);
    this.messages.push({
      role: 'assistant',
      title: `${res.category} — ${res.title}`,
      text: res.tips ? `${res.answer}\n💡 ${res.tips}` : res.answer,
      matchedId: res.matchedId
    });
    if (this.messages.length > 30) {
      this.messages = this.messages.slice(-30);
    }
    this.scrollOffset = 0;
    return res;
  }

  clearHistory() {
    this.messages = [
      {
        role: 'assistant',
        title: 'Assistant CIEL IA (Hors-Ligne)',
        text: 'Conversation réinitialisée. Quelle notion Bac Pro CIEL veux-tu réviser ?'
      }
    ];
    this.scrollOffset = 0;
  }

  scroll(delta = 0) {
    const maxScroll = Math.max(0, this.messages.length - 2);
    this.scrollOffset = Math.max(0, Math.min(maxScroll, this.scrollOffset + delta));
    return this.scrollOffset;
  }
}
