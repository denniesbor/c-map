"""
Role: Initial schema migration.
Description: Creates the users, substations, and markers tables matching
the ORM models. Targets PostgreSQL, so attributes uses JSONB directly.
Author: Bor
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("username", sa.String(150), nullable=False),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("first_name", sa.String(150), nullable=False),
        sa.Column("last_name", sa.String(150), nullable=False),
        sa.Column("password", sa.String(128), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
    )
    op.create_index("ix_users_username", "users", ["username"], unique=True)
    op.create_table(
        "substations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("ss_id", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False
        ),
        sa.Column(
            "updated_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True
        ),
    )
    op.create_index("ix_substations_ss_id", "substations", ["ss_id"], unique=True)
    op.create_table(
        "markers",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "substation_id",
            sa.Integer(),
            sa.ForeignKey("substations.id"),
            nullable=False,
        ),
        sa.Column("label", sa.String(100), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("attributes", postgresql.JSONB(), nullable=False),
    )
    op.create_index("ix_markers_substation_id", "markers", ["substation_id"])


def downgrade() -> None:
    op.drop_index("ix_markers_substation_id", table_name="markers")
    op.drop_table("markers")
    op.drop_index("ix_substations_ss_id", table_name="substations")
    op.drop_table("substations")
    op.drop_index("ix_users_username", table_name="users")
    op.drop_table("users")
