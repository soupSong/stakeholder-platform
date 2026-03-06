"""add partial unique index for active class teacher

Revision ID: beef5d6aa037
Revises: 43c723d1a8b9
Create Date: 2026-02-15 08:41:35.056204

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'beef5d6aa037'
down_revision: Union[str, Sequence[str], None] = '43c723d1a8b9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.execute("""
        CREATE UNIQUE INDEX uq_active_class_teacher
        ON classrooms (class_teacher_id)
        WHERE is_archived = false AND class_teacher_id IS NOT NULL;
    """)


def downgrade() -> None:
    """Downgrade schema."""
    op.execute("""
        DROP INDEX IF EXISTS uq_active_class_teacher;
    """)
