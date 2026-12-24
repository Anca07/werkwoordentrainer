-- Id chosen by the browser, so that a resent answer is stored only once.
ALTER TABLE review ADD COLUMN client_id UUID;
CREATE UNIQUE INDEX idx_review_client_id ON review (client_id);
