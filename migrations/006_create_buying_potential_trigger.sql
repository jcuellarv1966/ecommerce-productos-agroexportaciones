BEGIN;

CREATE TRIGGER trg_calculate_buying_potential
    BEFORE INSERT OR UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION calculate_buying_potential();

COMMIT;