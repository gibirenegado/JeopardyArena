# Jeopardy Arena — Troubleshooting

## Common Issues & Solutions

1. **Gemini AI Question Generation fails**:
   - Ensure `GEMINI_API_KEY` is correctly configured in **Settings > Secrets**.
   - Check server console logs for API rate limits or quota errors.

2. **Player cannot join with PIN**:
   - Verify the 6-digit PIN matches the active game session.
   - Ensure both host and player devices are connected to the same network / server instance.

3. **Buzzer delay**:
   - Server-authoritative timing resolves network jitter. Ensure stable Wi-Fi connection for live tournament venues.
