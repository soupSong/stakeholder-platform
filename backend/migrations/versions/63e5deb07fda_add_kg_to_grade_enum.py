"""add KG to grade_enum

Revision ID: 63e5deb07fda
Revises: 0355fd8c3f5b
Create Date: 2026-02-15 10:14:32.822572

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '63e5deb07fda'
down_revision: Union[str, Sequence[str], None] = '0355fd8c3f5b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.execute("ALTER TYPE grade_enum ADD VALUE 'KG'")
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
