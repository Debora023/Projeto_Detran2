function Footer() {
  return (
    <footer style={styles.footer}>
      <p>
        © Grupo LL | Todos os direitos reservados | Site Desenvolvido por alunos
        da Escola Técnica Adélia.
      </p>
    </footer>
  );
}

const styles = {
  footer: {
    width: "100%",
    padding: "15px",
    textAlign: "center" as const,
    backgroundColor: "#111",
    color: "#fff",
    position: "fixed" as const,
    bottom: 0,
    left: 0,
    fontSize: "14px",
  },
};

export default Footer;