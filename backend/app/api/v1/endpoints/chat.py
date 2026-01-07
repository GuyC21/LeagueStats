from fastapi import APIRouter
from app.schemas.chat import ChatRequest, ChatResponse
from app.core.config import settings
import random
import os

# Try to import google-generativeai
try:
    import google.generativeai as genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

router = APIRouter()

@router.post("/", response_model=ChatResponse)
async def chat_with_champion(request: ChatRequest):
    """
    Hybrid Chat:
    - If GEMINI_API_KEY is set: Uses Real AI (Google GenAI SDK).
    - If missing: Uses Mock Logic (Random Scenarios).
    """
    champion_name = request.champion
    user_msg = request.message
    
    # --- REAL AI MODE ---
    # --- REAL AI MODE ---
    if settings.GEMINI_API_KEY and HAS_GENAI:
        # List of models to try (Redundancy for Free Tier Limits)
        # If one is rate-limited (429), we try the next.
        candidate_models = [
            "gemini-2.5-flash",                   # Newest verified model from your logs
            "gemini-2.0-flash-lite-preview-02-05", # "Lite" usually means better free tier quota
            "gemini-2.0-flash",                   # Standard fallback
            "gemini-flash-latest"                 # Ultimate fallback
        ]

        genai.configure(api_key=settings.GEMINI_API_KEY)
        prompt = f"System: You are {champion_name} from League of Legends. Roleplay as this character. Be concise, act in character (angry, crazy, noble, etc depending on lore). Do not mention you are an AI.\nUser: {user_msg}"

        for model_name in candidate_models:
            try:
                # print(f"DEBUG: Trying model {model_name}...") 
                model = genai.GenerativeModel(model_name)
                response = model.generate_content(prompt)
                return ChatResponse(response=response.text)
            except Exception as e:
                print(f"AI Warning: Model {model_name} failed ({e}). Trying next...")
                continue
        
        print("AI Error: All models failed. Falling back to mock.")
        # Fallthrough to mock logic

    # --- MOCK FALLBACK MODE ---
    # Enhanced Mock Database
    MOCK_RESPONSES = {
        "Jinx": [
            "Zap! Did you see that? 💥",
            "Rules are made to be broken... like buildings! or people!",
            "I'm crazy? You should see my sister!",
            "Three guns means never having to say 'I'm sorry'."
        ],
        "Garen": [
            "DEMACIA!! ⚔️",
            "My heart and sword always for Demacia.",
            "Justice comes on swift wings.",
            "Fear not, I am coming."
        ],
        "Teemo": [
            "Hut, two, three, four!",
            "Size doesn't mean everything.",
            "Never underestimate the power of the Scout's code."
        ],
        "Aatrox": [
             "I am not your enemy, I am THE enemy!",
             "Patience is not a virtue I possess.",
             "I shall cut this world apart!",
             "Hear the silence of annihilation!"
        ],
        "Ahri": [
             "Don't you trust me?",
             "Completing the puzzle... with your life.",
             "Shall we play?"
        ],
    }
    
    responses = None
    for key, quotes in MOCK_RESPONSES.items():
        if key.lower() in champion_name.lower():
            responses = quotes
            break
            
    if not responses:
        responses = [
            f"I am {champion_name}, and I will crush you!",
            "Why do you disturb me, summoner?",
            "My blade is ready.",
            "Victory awaits."
        ]
        
    # Conversational Triggers (Simple)
    lower_msg = user_msg.lower()
    if "hello" in lower_msg or "hi" in lower_msg:
         return ChatResponse(response=f"Greetings. I am {champion_name}.")
         
    # Deterministic Selection
    seed_idx = (len(user_msg) + ord(user_msg[0])) % len(responses)
    return ChatResponse(response=responses[seed_idx])
