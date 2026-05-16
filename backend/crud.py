from sqlalchemy.orm import Session
from passlib.context import CryptContext
import models
import schemas

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = pwd_context.hash(user.password)
    db_user = models.User(
        first_name=user.first_name,
        last_name=user.last_name,
        country=user.country,
        phone=user.phone,
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_or_create_oauth_user(db: Session, email: str, name: str):
    user = get_user_by_email(db, email=email)
    if user:
        return user
    
    # Generate a username from the email
    username_base = email.split("@")[0].lower()
    username = username_base
    counter = 1
    while get_user_by_username(db, username):
        username = f"{username_base}{counter}"
        counter += 1

    first_name = name.split(" ")[0] if name else "User"
    last_name = " ".join(name.split(" ")[1:]) if name and " " in name else ""
    
    db_user = models.User(
        first_name=first_name,
        last_name=last_name,
        country="",
        phone="",
        username=username,
        email=email,
        hashed_password=None  # OAuth users don't have a password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
