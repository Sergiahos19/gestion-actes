
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  verifierTransition,
  verifierMotifRejet,
  verifierNpi,
  verifierNombreCopies
} from "./demande.rules";

describe("Règles de gestion des demandes", () => {
  it("accepte un NPI de 10 chiffres", () => {
    assert.equal(verifierNpi("1234567890"), true);
  });

  it("refuse un NPI incorrect", () => {
    assert.equal(verifierNpi("12345"), false);
    assert.equal(verifierNpi("12345678901"), false);
    assert.equal(verifierNpi("123456789a"), false);
  });

  it("accepte entre 1 et 5 copies", () => {
    for (let nombre = 1; nombre <= 5; nombre++) {
      assert.equal(verifierNombreCopies(nombre), true);
    }
  });

  it("refuse un nombre de copies invalide", () => {
    assert.equal(verifierNombreCopies(0), false);
    assert.equal(verifierNombreCopies(6), false);
    assert.equal(verifierNombreCopies(2.5), false);
  });

  it("autorise le passage de déposée à en cours", () => {
    assert.equal(verifierTransition("deposee", "en_cours"), true);
  });

  it("autorise le passage de en cours à validée", () => {
    assert.equal(verifierTransition("en_cours", "validee"), true);
  });

  it("autorise le passage de en cours à rejetée", () => {
    assert.equal(verifierTransition("en_cours", "rejetee"), true);
  });

  it("refuse une transition interdite", () => {
    assert.equal(verifierTransition("deposee", "validee"), false);
    assert.equal(verifierTransition("validee", "en_cours"), false);
    assert.equal(verifierTransition("rejetee", "validee"), false);
  });

  it("exige un motif non vide pour un rejet", () => {
    assert.equal(verifierMotifRejet("Document incorrect"), true);
    assert.equal(verifierMotifRejet(""), false);
    assert.equal(verifierMotifRejet("   "), false);
  });
});
