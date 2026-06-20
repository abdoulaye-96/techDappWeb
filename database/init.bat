@echo off
echo Creation de la base de donnees UCHK...
set PGPASSWORD=postgres
psql -U postgres -c "CREATE DATABASE uchk_university WITH ENCODING='UTF8';" 2>nul
psql -U postgres -d uchk_university -f schema.sql
echo Base de donnees initialisee avec succes !
pause
