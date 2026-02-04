from pydantic import BaseModel

class ChatRequest(BaseModel):
    champion: str
    message: str

class ChatResponse(BaseModel):
    response: str
