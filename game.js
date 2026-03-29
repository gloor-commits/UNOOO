class UNOGame {
    constructor() {
        this.socket = io('https://uno-game-server.onrender.com'); // Cambia por tu servidor
        this.username = '';
        this.roomId = '';
        this.hand = [];
        this.players = [];
        this.isMyTurn = false;
        this.topCard = {};
        this.gameState = 'waiting';
        this.currentVoiceStream = null;
        this.peer = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.initVoice();
        this.initPeerJS();
    }

    bindEvents() {
        // Controles principales
        document.getElementById('createRoomBtn').onclick = () => this.createRoom();
        document.getElementById('joinBtn').onclick = () => this.joinRoom();
        document.getElementById('copyRoom').onclick = () => this.copyRoomCode();
        
        // Document.getElementById('username').addEventListener('keypress', (e) => {
        //     if (e.key === 'Enter') this.joinRoom();
        // });

        // Juego
        document.getElementById('drawBtn').onclick = () => this.drawCard();
        document.getElementById('unoBtn').onclick = () => this.sayUno();

        // Chat
        document.getElementById('sendMsg').onclick = () => this.sendMessage();
        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Stickers
        document.querySelectorAll('.sticker-btn').forEach(btn => {
            btn.onclick = (e) => this.sendSticker(e.target.dataset.sticker);
        });

        // Socket events
        this.socket.on('roomCreated', (data) => this.onRoomCreated(data));
        this.socket.on('roomJoined', (data) => this.onRoomJoined(data));
        this.socket.on('gameStart', (data) => this.onGameStart(data));
        this.socket.on('turnUpdate', (data) => this.onTurnUpdate(data));
        this.socket.on('cardPlayed', (data) => this.onCardPlayed(data));
        this.socket.on('drawCard', (data) => this.onDrawCard(data));
        this.socket.on('unoSaid', (data) => this.onUnoSaid(data));
        this.socket.on('playerList', (data) => this.updatePlayers(data));
        this.socket.on('chatMessage', (data) => this.addChatMessage(data));
        this.socket.on('gameOver', (data) => this.onGameOver(data));
    }

    createRoom() {
        this.username = document.getElementById('username').value.trim() || 'Jugador';
        if (!this.username) {
            alert('¡Ingresa tu nombre!');
            return;
        }
        this.socket.emit('createRoom', { username: this.username });
    }

    joinRoom() {
        this.username = document.getElementById('username').value.trim() || 'Jugador';
        const roomCode = prompt('Ingresa el código de la sala:');
        if (!this.username || !roomCode) return;
        
        this.socket.emit('joinRoom', { 
            username: this.username, 
            roomId: roomCode.toUpperCase() 
        });
    }

    copyRoomCode() {
        navigator.clipboard.writeText(this.roomId).then(() => {
            const btn = document.getElementById('copyRoom');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => btn.innerHTML = originalText, 2000);
        });
    }

    onRoomCreated(data) {
        this.roomId = data.roomId;
        document.getElementById('roomCode').textContent = `Sala: ${this.roomId}`;
