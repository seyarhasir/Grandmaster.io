# Grandmaster.io ♟️

A modern, real-time multiplayer chess platform built with React, TypeScript, and Firebase. Challenge friends online or practice offline with a beautiful, responsive interface.

## ✨ Features

- 🎮 **Real-time Multiplayer** - Play chess with friends in real-time using Firebase
- 🏠 **Offline Mode** - Practice with pass & play when you're offline
- ✅ **Full Chess Rules** - Complete rule validation including castling, en passant, and pawn promotion
- 📜 **Move History** - Track every move with algebraic notation
- 🎯 **Game Status** - Automatic detection of checkmate, stalemate, and draws
- 🏆 **Victory Modals** - Beautiful end-game screens with rematch options
- 🎨 **Modern UI** - Clean, dark-themed interface with smooth animations
- 📱 **Responsive Design** - Works perfectly on mobile, tablet, and desktop
- 👤 **User Profiles** - Custom usernames and game tracking

## 🚀 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Firestore, Authentication)
- **Icons**: Lucide React
- **Notifications**: Sonner

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/grandmaster-io.git
   cd grandmaster-io
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:3000`

## 📁 Project Structure

```
grandmaster-io/
├── components/       # React components
│   ├── Board.tsx    # Chess board with piece rendering
│   ├── GameView.tsx # Main game interface
│   └── LobbyView.tsx # Game lobby
├── contexts/        # React contexts for state management
├── hooks/           # Custom React hooks
│   ├── useGame.ts   # Game state management
│   └── useLobby.ts  # Lobby state management
├── services/        # Firebase services
│   ├── auth.ts      # Authentication
│   ├── games.ts     # Game operations
│   └── profiles.ts  # User profiles
├── utils/           # Utility functions
│   ├── chessLogic.ts # Chess rules & validation
│   └── validation.ts # Input validation
└── types.ts         # TypeScript definitions
```

## 🎮 How to Play

1. **Start a Game**
   - Click "Create Game" to start a new online match
   - Or use "Pass & Play" for offline practice

2. **Make Moves**
   - Click a piece to select it
   - Click a highlighted square to move
   - The game validates all moves according to chess rules

3. **Game Features**
   - See legal moves highlighted in yellow
   - View captured pieces on the sidebar
   - Check move history in real-time
   - Flip the board orientation anytime

## 🎨 Customization

### Chess Pieces

You can customize the chess pieces by adding your own SVG files to `/public/chess-pieces/`:

- `pawn-white.svg`, `pawn-black.svg`
- `rook-white.svg`, `rook-black.svg`
- `knight-white.svg`, `knight-black.svg`
- `bishop-white.svg`, `bishop-black.svg`
- `queen-white.svg`, `queen-black.svg`
- `king-white.svg`, `king-black.svg`

Then set `useImageFiles = true` in `components/Icons.tsx`.

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready to deploy to any static hosting service.

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables
4. Deploy!

## 🧪 Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 📝 Notes

- The game works in offline mode without Firebase configuration
- Anonymous authentication is used (no email/password required)
- All chess rules are properly implemented and validated

## 📄 License

MIT

---

Built with ❤️ and lots of coffee ☕
