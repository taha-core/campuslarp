-- Run as a SQL Server administrator, in SSMS. Do not overwrite an existing database.
USE master;
GO
IF DB_ID(N'CampuslyDB') IS NULL
    EXEC(N'CREATE DATABASE CampuslyDB COLLATE Latin1_General_100_CI_AS_SC');
GO
USE CampuslyDB;
GO
SELECT DB_NAME() AS selectedDatabase, SERVERPROPERTY('ProductVersion') AS engineVersion;
