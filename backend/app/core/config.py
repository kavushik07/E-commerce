from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Paint Shop API"
    api_prefix: str = "/api"
    debug: bool = True
    secret_key: str = "6f131129-a05e-4c4a-a4a2-25b9fbc49bbc"
    access_token_expire_minutes: int = 60 * 24 * 7

    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3307
    mysql_user: str = "root"
    mysql_password: str = "root123"
    mysql_database: str = "paint_shop"

    frontend_origin: str = "http://localhost:5173"

    @property
    def mysql_url(self) -> str:
        return (
            "mysql+pymysql://"
            f"{self.mysql_user}:{self.mysql_password}@{self.mysql_host}:{self.mysql_port}/"
            f"{self.mysql_database}?charset=utf8mb4"
        )

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
