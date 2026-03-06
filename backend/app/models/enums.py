from enum import Enum

class GradeEnum(str, Enum):
    NURSERY = "NURSERY"
    LKG = "LKG"
    UKG = "UKG"
    KG = "KG"
    G1 = "G1"
    G2 = "G2"
    G3 = "G3"
    G4 = "G4"
    G5 = "G5"
    G6 = "G6"
    G7 = "G7"
    G8 = "G8"

class GenderEnum(str, Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"