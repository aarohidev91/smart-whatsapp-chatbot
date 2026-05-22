# 🤖 Smart WhatsApp Chatbot (Gemini + Baileys)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.18.0-brightgreen.svg)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-8.x-orange.svg)](https://pnpm.io/)

Next-Generation WhatsApp Chatbot powered by **Google's Gemini AI** and the robust **Baileys** library. This bot is designed to be smart, multilingual, and context-aware, providing an experience similar to ChatGPT.

## ✨ Features

- **🧠 Gemini-Powered Intelligence**: Leverages Google's state-of-the-art AI for human-like, intelligent responses.
- **🗣️ Multilingual & Context-Aware**: Understands and replies in any language while maintaining conversation history for context.
- **🚀 High Performance**: Built on Baileys for a fast and reliable connection to WhatsApp.
- **🔄 Auto-Reconnect**: Automatically handles connection drops and attempts to reconnect.
- **📲 QR Code in Terminal**: Simple setup by scanning a QR code directly in your terminal.
- **🌐 Health Check Endpoint**: Includes a simple HTTP server to monitor the bot's status.
- **🛠️ Easy to Customize**: Clean and well-documented code that is easy to extend.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version `18.18.0` or higher.
- **pnpm**: Recommended package manager for this project.
- **Git**: For cloning the repository.

## 🚀 Getting Started

Follow these steps to get your chatbot up and running.

### 1. Clone the Repository

```bash
git clone https://github.com/aman179102/smart-whatsapp-chatbot.git
cd whatsapp-bot
```

### 2. Install Dependencies

This project uses `pnpm` for package management. Install it if you haven't already:

```bash
npm install -g pnpm
```

Then, install the project dependencies:

```bash
pnpm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root of the project by copying the example file:

```bash
cp .env.example .env
```

Now, open the `.env` file and add your **Gemini API Key**:

```ini
# Get your API key from https://aistudio.google.com/apikey
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE

# Gemini model (update this when a newer model is released)
GEMINI_MODEL=gemini-2.5-flash

# Other variables (defaults are usually fine)
PORT=3000
```

### 4. Run the Bot

Start the bot using the following command:

```bash
pnpm start
```

On the first run, a **QR code** will appear in your terminal. Scan it with your phone using the WhatsApp "Linked Devices" feature to connect the bot.

## ⚙️ Available Scripts

- `pnpm start`: Starts the bot in production mode.
- `pnpm dev`: Starts the bot in development mode with hot-reloading.
- `pnpm clean`: Removes `node_modules` and authentication files.
- `pnpm reinstall`: Cleans the project and reinstalls dependencies.
- `pnpm logs`: Tails the application logs.

## 🔒 Environment Variables

| Variable            | Description                                                                 | Default            |
| ------------------- | --------------------------------------------------------------------------- | ------------------ |
| `GEMINI_API_KEY`    | **Required.** Your API key for the Google Gemini AI.                        | `null`             |
| `GEMINI_MODEL`      | The Gemini model to use (e.g. `gemini-2.5-flash`, `gemini-2.5-pro`).        | `gemini-2.5-flash` |
| `PORT`              | The port for the health check server.                                       | `3000`             |

---

<div align="center">

### Built with ❤️ by [Aman Kumar](https://github.com/aman179102)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-aman179102-blue?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/aman179102/)
[![X](https://img.shields.io/badge/X-aman179102-black?style=for-the-badge&logo=x)](https://x.com/aman179102)
[![Instagram](https://img.shields.io/badge/Instagram-aman179102-purple?style=for-the-badge&logo=instagram)](https://www.instagram.com/aman179102/)
[![GitHub](https://img.shields.io/badge/GitHub-aman179102-darkgrey?style=for-the-badge&logo=github)](https://github.com/aman179102)
[![Pinterest](https://img.shields.io/badge/Pinterest-aman179102-red?style=for-the-badge&logo=pinterest)](https://www.pinterest.com/aman179102/)
[![Reddit](https://img.shields.io/badge/Reddit-aman179102-orange?style=for-the-badge&logo=reddit)](https://www.reddit.com/user/aman179102/)

</div>
