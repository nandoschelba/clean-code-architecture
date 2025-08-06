drop schema if exists ccca cascade;

create schema ccca;

create table ccca.account (
	account_id uuid,
	name text,
	email text,
	document text,
	password text,
	primary key (account_id)
);

create table ccca.account_wallet (
	account_id uuid primary key,
	btc_balance numeric(18, 2),
	usd_balance numeric(18, 8),
	foreign key (account_id) references ccca.account(account_id)
)