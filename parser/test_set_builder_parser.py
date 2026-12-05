import unittest
from set_builder_parser import parse_set_builder


class TestSetBuilderParser(unittest.TestCase):
    def test_does_not_end_in_abb(self):
        res = parse_set_builder("L = ( w e {a,b}* | such that w does not end in abb )")
        self.assertTrue(res["isSetBuilder"])
        self.assertEqual(res["kind"], "regular")
        self.assertTrue(res["complement"])
        self.assertEqual(res["regex"], "(a|b)*abb")
        self.assertEqual(res["alphabet"], ["a", "b"])

    def test_ends_in_01(self):
        res = parse_set_builder("L = { w ∈ {0,1}* | w ends in 01 }")
        self.assertTrue(res["isSetBuilder"])
        self.assertEqual(res["kind"], "regular")
        self.assertFalse(res["complement"])
        self.assertEqual(res["regex"], "(0|1)*01")

    def test_does_not_contain_bb(self):
        res = parse_set_builder("L = { w in {a,b}* | such that w does not contain bb }")
        self.assertTrue(res["isSetBuilder"])
        self.assertEqual(res["kind"], "regular")
        self.assertTrue(res["complement"])
        self.assertEqual(res["regex"], "(a|b)*bb(a|b)*")

    def test_starts_with_ab(self):
        res = parse_set_builder("L = { w ∈ {a,b}* | w starts with ab }")
        self.assertEqual(res["kind"], "regular")
        self.assertFalse(res["complement"])
        self.assertEqual(res["regex"], "ab(a|b)*")

    def test_even_number_of_a(self):
        res = parse_set_builder("L = { w ∈ {a,b}* | w has even number of a }")
        self.assertEqual(res["kind"], "regular")
        self.assertFalse(res["complement"])
        self.assertEqual(res["regex"], "b*(ab*ab*)*")

    def test_non_regular_an_bn(self):
        res = parse_set_builder("L = ( a^n b^n | n >= 0)")
        self.assertTrue(res["isSetBuilder"])
        self.assertEqual(res["kind"], "non_regular")
        self.assertEqual(res["supportedModels"], ["pda", "cfg", "tm"])
        self.assertEqual(res["cfgCode"], "S -> a S b | eps")

    def test_non_regular_0n_1n_ge_1(self):
        res = parse_set_builder("L = { 0^n 1^n | n >= 1 }")
        self.assertEqual(res["kind"], "non_regular")
        self.assertEqual(res["cfgCode"], "S -> 0 S 1 | 0 1")

    def test_non_regular_palindrome(self):
        res = parse_set_builder("L = { w ∈ {a,b}* | w = w^R }")
        self.assertEqual(res["kind"], "non_regular")
        self.assertIn("pda", res["supportedModels"])
        self.assertIn("cfg", res["supportedModels"])

    def test_plain_regex_not_set_builder(self):
        res = parse_set_builder("(a|b)*abb")
        self.assertFalse(res["isSetBuilder"])


if __name__ == "__main__":
    unittest.main()
